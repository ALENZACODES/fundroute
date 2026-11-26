// An error whose message is safe to show to the person using the app.
export class UserError extends Error {
  constructor(message, details) {
    super(message);
    this.userError = true;
    this.details = details;
  }
}
