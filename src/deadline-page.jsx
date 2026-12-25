import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight, ArrowUpRight, CalendarPlus, Clock, Globe, Lock, Printer, ShieldAlert} from 'lucide-react';
import {Link} from './pages';
import {asksFederal, calculate, calendarFile, daysBetween, isoDate, parseDate, today} from './deadlines';
import {deadlinesEn, deadlinesEs} from './deadline-text';
import './deadline-page.css';

function Choices({legend, name, options, value, onChange}) {
  return <fieldset><legend>{legend}</legend>
    <div className="choices">{options.map(([id, label]) => <label key={id} className={'choice' + (value === id ? ' on' : '')}>
      <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)}/>{label}</label>)}</div>
  </fieldset>;
}

export default function Deadlines({spanish, go}) {
  const t = spanish ? deadlinesEs : deadlinesEn;
  const [answers, setAnswers] = useState({situation: '', place: '', federal: '', happened: '', denied: ''});
  // Judge a date only once the person has left the field, not while typing the year.
  const [checked, setChecked] = useState({});
  const set = patch => setAnswers({...answers, ...patch});
  const {situation, place} = answers;
  const now = today();
  const outside = place === 'outside';
  const needsFederal = asksFederal(situation) && place && !outside;
  const ready = situation && place && !outside && (!needsFederal || answers.federal);
  const federal = needsFederal && answers.federal === 'yes';
  // Only claims against a California or federal agency have a denial letter to ask about.
  const asksDenied = situation === 'government' && (federal || place === 'california');

  const happened = parseDate(answers.happened), denied = asksDenied ? parseDate(answers.denied) : null;
  const future = date => daysBetween(now, date) > 0;
  const happenedError = happened ? (future(happened) ? t.dateErrors.future : '')
    : checked.happened && answers.happened ? t.dateErrors.invalid : '';
  const deniedError = denied ? (future(denied) ? t.dateErrors.future : happened && daysBetween(happened, denied) < 0 ? t.dateErrors.denied : '') : '';

  const results = useMemo(() => ready && happened && !happenedError
    ? calculate({situation, place, federal, happened, denied: deniedError ? null : denied}) : null,
  [ready, situation, place, federal, answers.happened, answers.denied, happenedError, deniedError]);
  const upcoming = results?.filter(item => item.date && item.daysLeft >= 0) ?? [];
  const showDate = date => new Intl.DateTimeFormat(spanish ? 'es-US' : 'en-US', {weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'})
    .format(new Date(Date.UTC(date.y, date.m - 1, date.d)));

  const url = useRef('');
  useEffect(() => () => URL.revokeObjectURL(url.current), []);
  function download() {
    const file = calendarFile(upcoming.map(item => ({...item, title: t.calendarTitle, note: t.calendarNote(t.rules[item.id][0], t.rules[item.id][4])})));
    URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(new Blob([file], {type: 'text/calendar;charset=utf-8'}));
    const link = Object.assign(document.createElement('a'), {href: url.current, download: spanish ? 'plazos.ics' : 'deadlines.ics'});
    link.click();
  }

  return <div className="wrap guide deadline-page" lang={t.lang}>
    <header className="guide-head">
      <div className="guide-top"><p className="eyebrow"><Clock size={15}/> {t.eyebrow}</p>
        <Link className="lang-switch" to={t.otherPath} go={go} hrefLang={spanish ? 'en' : 'es'}><Globe size={15}/> {t.otherLabel}</Link></div>
      <h1>{t.title}</h1>
      <p className="lead">{t.lead}</p>
      <div className="emergency soon" role="note"><Lock size={20}/><p><strong>{t.privacy[0]}</strong> {t.privacy[1]}</p></div>
    </header>

    <form className="calculator" aria-label={t.formLabel} autoComplete="off" onSubmit={event => event.preventDefault()}>
      <Choices legend={t.q1} name="situation" options={t.situations} value={situation} onChange={id => set({situation: id, federal: '', denied: ''})}/>
      {situation && <Choices legend={t.q2} name="place" options={t.places} value={place} onChange={id => set({place: id, denied: ''})}/>}
      {needsFederal && <Choices legend={situation === 'job' ? t.q3Job : t.q3Government} name="federal" options={t.federalOptions[situation]}
        value={answers.federal} onChange={id => set({federal: id, denied: ''})}/>}
      {ready && <div className="date-question">
        <label htmlFor="happened">{t.q4}</label>
        <input id="happened" type="date" min="1900-01-01" max={isoDate(now)} value={answers.happened} aria-describedby="happened-hint" aria-invalid={Boolean(happenedError)}
          onChange={event => set({happened: event.target.value})} onBlur={() => setChecked({...checked, happened: true})}/>
        <p className="hint" id="happened-hint">{t.q4Hint}</p>
        {happenedError && <p role="alert" className="alert">{happenedError}</p>}
      </div>}
      {ready && asksDenied && happened && !happenedError && <div className="date-question">
        <label htmlFor="denied">{t.q5} <span className="optional">{t.optional}</span></label>
        <input id="denied" type="date" min={answers.happened} max={isoDate(now)} value={answers.denied} aria-describedby="denied-hint" aria-invalid={Boolean(deniedError)}
          onChange={event => set({denied: event.target.value})}/>
        <p className="hint" id="denied-hint">{t.q5Hint}</p>
        {deniedError && <p role="alert" className="alert">{deniedError}</p>}
      </div>}
    </form>

    {outside && situation && <section className="deadline-results"><h2>{t.outside[0]}</h2><p>{t.outside[1]}</p>
      <Link className="button" to={t.helpPath + '#worldwide'} go={go}>{t.outside[2]} <ArrowRight size={17}/></Link></section>}

    {results && <section className="deadline-results" aria-labelledby="results-title">
      <h2 id="results-title">{t.resultsTitle}</h2>
      <p className="muted" role="status">{t.counted(showDate(happened))}</p>
      <ol>{results.map(({id, date, daysLeft, status}) => {
        const [name, limit, detail, source, link] = t.rules[id];
        return <li key={id} className={'result ' + status}>
          <div className="result-date">
            {date ? <><time dateTime={isoDate(date)}>{showDate(date)}</time><span className="result-status">{status === 'passed' ? t.passed : t.daysLeft(daysLeft)}</span></>
              : <strong>{t.unknown}</strong>}
          </div>
          <div><h3>{name}</h3>{date && <p className="result-limit">{limit}</p>}<p>{detail}</p>
            <a href={link} target="_blank" rel="noreferrer">{t.sourceLabel}: {source} <ArrowUpRight size={14}/></a></div>
        </li>;
      })}</ol>
      {results.some(item => item.status === 'passed') && <div className="emergency" role="note"><ShieldAlert size={22}/><p>{t.passedNote}</p></div>}
      <div className="result-actions">
        {upcoming.length > 0 && <button type="button" className="button" onClick={download} aria-describedby="calendar-hint"><CalendarPlus size={17}/> {t.calendar}</button>}
        <button type="button" className="text-button" onClick={() => window.print()}><Printer size={16}/> {t.print}</button>
      </div>
      {upcoming.length > 0 && <p className="hint" id="calendar-hint">{t.calendarHint}</p>}
    </section>}

    <section className="deadline-warnings">
      <h2>{t.warningTitle}</h2>
      <ul>{t.warnings.map(text => <li key={text}>{text}</li>)}</ul>
      <Link className="button outline" to={t.helpPath + '#lawyer'} go={go}>{t.helpLink} <ArrowRight size={17}/></Link>
    </section>
  </div>;
}
