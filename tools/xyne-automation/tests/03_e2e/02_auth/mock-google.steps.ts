import { expect } from '@playwright/test';
import { Step } from 'gauge-ts';
import { testContext } from '@/tests/shared/runtime/test-context';

const MOCK_GOOGLE_LOGIN = 'https://app.mockatoo.globalunderdog.com/google';

export class MockGoogleSteps {
  @Step('clicking Google sign-in and reaching the Mockatoo login page')
  public async reachMockGoogleLogin(): Promise<void> {
    await testContext.activePage.getByRole('button', { name: 'Sign in with Google' }).click();
    await testContext.activePage.waitForURL((url) => url.origin === MOCK_GOOGLE_LOGIN.replace('/google', ''), {
      timeout: 30000,
    });
    expect(testContext.activePage.url()).toContain('/google/');
  }

  @Step('completing Google sign-in with Mockatoo credentials')
  public async completeMockGoogleSignIn(): Promise<void> {
    const email = process.env.MOCKATOO_TEST_EMAIL;
    const password = process.env.MOCKATOO_TEST_PASSWORD;
    if (!email || !password) {
      console.info('::notice::Skipping full Mockatoo Google sign-in: credentials are not configured');
      return;
    }

    await testContext.activePage.locator('#email').fill(email);
    await testContext.activePage.getByRole('button', { name: 'Log in with password' }).click();
    await testContext.activePage.locator('#password').fill(password);
    await testContext.activePage.getByRole('button', { name: 'Log in with password' }).click();
    const authorize = testContext.activePage.getByRole('button', { name: 'Authorize' });
    if (await authorize.isVisible().catch(() => false)) await authorize.click();
    await testContext.activePage.waitForURL((url) => !url.origin.includes('mockatoo.globalunderdog.com'), {
      timeout: 30000,
    });
  }
}
