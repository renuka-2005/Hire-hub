export const checkStudentEligibility = (student, job) => {
  const reasons = [];
  const elig = job.eligibility || {};
  const cgpa = student.education?.graduationDetails?.cgpa ?? 0;
  const tenth = student.education?.tenthDetails?.percentage ?? 0;
  const twelfth = student.education?.twelfthDetails?.percentage ?? 0;
  const backlogs = student.education?.graduationDetails?.backlogs ?? 0;
  const gradYear = student.batch || student.education?.graduationDetails?.yearOfPassing;

  if (elig.minCGPA && cgpa < elig.minCGPA) {
    reasons.push(`Min CGPA ${elig.minCGPA} required (yours: ${cgpa})`);
  }
  if (elig.minTenthPercentage && tenth < elig.minTenthPercentage) {
    reasons.push(`Min 10th ${elig.minTenthPercentage}% required`);
  }
  if (elig.minTwelfthPercentage && twelfth < elig.minTwelfthPercentage) {
    reasons.push(`Min 12th ${elig.minTwelfthPercentage}% required`);
  }
  if (elig.maxBacklogs !== undefined && backlogs > elig.maxBacklogs) {
    reasons.push(`Max ${elig.maxBacklogs} active backlogs allowed (yours: ${backlogs})`);
  }
  if (elig.allowedBranches?.length) {
    const allowed = elig.allowedBranches.map((b) => b.toLowerCase().trim());
    if (!student.department || !allowed.includes(student.department.toLowerCase().trim())) {
      reasons.push(`Allowed departments: ${elig.allowedBranches.join(', ')}`);
    }
  }
  if (elig.allowedBatches?.length) {
    if (!gradYear || !elig.allowedBatches.includes(Number(gradYear))) {
      reasons.push(`Allowed graduation years: ${elig.allowedBatches.join(', ')}`);
    }
  }

  return { isEligible: reasons.length === 0, eligibilityReasons: reasons };
};
