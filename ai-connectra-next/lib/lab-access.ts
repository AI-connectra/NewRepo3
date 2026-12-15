import { isAdminUser } from './access';
export function assignments(uid: string) {
  return (
    process.env.LAB_REVIEWERS?.split(',')
      .map((x) => x.trim().split(':'))
      .filter(([p, u]) => p && u === uid)
      .map(([p]) => p) || []
  );
}
export function canReview(uid: string, p: string) {
  return isAdminUser(uid) || assignments(uid).includes(p);
}
