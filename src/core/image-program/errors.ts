export interface ValidationIssue {
  path: string;
  message: string;
  code: string;
}

export class ProgramValidationError extends Error {
  public readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(`Image Program validation failed with ${issues.length} issue(s)`);
    this.name = 'ProgramValidationError';
    this.issues = issues;
  }
}