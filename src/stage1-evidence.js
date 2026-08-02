// Materialized only after the Stage 1 browser runtime contract passed 59/59.
// Controls not listed here remain interaction-pending and runtimeTests=not-run.
export const stage1ImplementedControlIds = [
  "RUNTIME-RESET", "C-01-CTL-02", "C-02-CTL-07", "C-04-CTL-02", "S1-C04-QTY", "C-04-CTL-09",
  "C-06-CTL-06", "S1-C06-SELECT-SI-0001", "C-06-CTL-08", "S1-C07-ROOM-NAME", "C-07-03-CTL-04",
  "S1-C07-WALL-LENGTH", "S1-C07-WALL-HEIGHT", "C-07-03-CTL-05", "C-07-03-CTL-07", "C-07-03-CTL-08",
  "C-07-04-CTL-04", "C-07-05-CTL-06", "C-07-05-CTL-07", "C-08-01-CTL-08", "S1-C08-ADDRESS",
  "S1-C08-SLOT", "A-05-10-CTL-12", "A-07-02-CTL-28", "T-15-01-CTL-10", "T-15-02-CTL-14",
  "S1-A0511-RETURN", "A-05-11-CTL-20", "C-09-01-CTL-09", "A-05-13-CTL-17", "C-09-02-CTL-09",
  "C-09-03-CTL-10", "C-10-01-CTL-09", "S1-PAY-FAIL", "C-10-02-CTL-05", "S1-PAY-SUCCESS",
  "C-11-01-CTL-10", "C-11-02-CTL-12", "S1-C1102-DESCRIPTION", "A-07-01-CTL-23", "T-03-CTL-10",
  "T-05-CTL-17", "T-06-CTL-03", "T-06-CTL-10", "T-07-CTL-08", "S1-C1604-REJECT-ADDITIONAL",
  "S1-C1604-ACCEPT-ADDITIONAL", "T-08-CTL-11", "C-18-CTL-09", "C-18-CTL-08", "S1-C18-ADVANCE-30D"
];

export const stage1ImplementedControlIdSet = new Set(stage1ImplementedControlIds);
export const stage1RuntimeEvidence = Object.freeze({ passed: 59, failed: 0, controls: 51, flows: 4, stateMachines: 5 });
