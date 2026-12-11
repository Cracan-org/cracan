import {ReCaptchaEnterpriseProvider} from 'firebase/app-check';

const tokenTimeoutMs = 5000;

export class AppCheckProvider extends ReCaptchaEnterpriseProvider {
  async getToken(isLimitedUse) {
    let timeoutId;
    const deadline = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        reject(new Error('Timed out obtaining a Firebase App Check token.'));
      }, tokenTimeoutMs);
    });

    try {
      // Firebase Auth waits for App Check before sending requests. Bound the
      // wait when the reCAPTCHA script or token exchange fails to settle.
      return await Promise.race([super.getToken(isLimitedUse), deadline]);
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
