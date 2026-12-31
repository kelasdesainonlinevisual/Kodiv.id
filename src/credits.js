import { db } from "./db.js";

export function debitCredits({ userId, jobId, amount, reason }) {
  const debit = db.transaction(() => {
    const user = db.prepare("SELECT credits FROM users WHERE id = ?").get(userId);
    if (!user) throw new Error("USER_NOT_FOUND");
    if (user.credits < amount) throw new Error("INSUFFICIENT_CREDITS");
    db.prepare("UPDATE users SET credits = credits - ? WHERE id = ?").run(amount, userId);
    db.prepare("INSERT INTO credit_ledger (user_id, job_id, amount, reason) VALUES (?, ?, ?, ?)")
      .run(userId, jobId, -amount, reason);
  });
  debit();
}
export function refundCredits({ userId, jobId, amount, reason }) {
  const refund = db.transaction(() => {
    db.prepare("UPDATE users SET credits = credits + ? WHERE id = ?").run(amount, userId);
    db.prepare("INSERT INTO credit_ledger (user_id, job_id, amount, reason) VALUES (?, ?, ?, ?)")
      .run(userId, jobId, amount, reason);
  });
  refund();
}
