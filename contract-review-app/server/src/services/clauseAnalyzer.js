const clauseRules = [
  {
    type: "termination",
    title: "Termination",
    matches: /\bterminat(?:e|ed|es|ing|ion)\b|\bcancel(?:led|lation|ing)?\b|\bexpiration\b|\bexpiry\b/i,
    risks: [
      {
        pattern: /\bwithout (?:cause|notice)\b|\bat any time\b|\bsole discretion\b/i,
        label: "One party may end the agreement without clear limits or notice.",
        severity: "high",
        points: 40,
      },
      {
        pattern: /\bauto(?:matic)?(?:ally)? renew(?:al|s)?\b/i,
        label: "Automatic renewal is mentioned; check the renewal and opt-out dates.",
        severity: "medium",
        points: 20,
      },
    ],
  },
  {
    type: "payment",
    title: "Payment",
    matches: /\bpayment\b|\bpayable\b|\binvoice\b|\bfees?\b|\bcompensation\b|\bbilling\b/i,
    risks: [
      {
        pattern: /\b(?:late fee|penalty|interest)\b.{0,60}\b(?:daily|per day|monthly|per month|per annum)\b/i,
        label: "A recurring late charge or interest term is present.",
        severity: "medium",
        points: 25,
      },
      {
        pattern: /\b(?:fees?|rates?|charges?)\b.{0,50}\b(?:may change|subject to change|at its discretion)\b/i,
        label: "Fees or rates may change under terms that need closer review.",
        severity: "high",
        points: 35,
      },
    ],
  },
  {
    type: "liability",
    title: "Liability",
    matches: /\bliabilit(?:y|ies)\b|\bindemnif(?:y|ies|ication)\b|\bdamages\b/i,
    risks: [
      {
        pattern: /\b(?:unlimited|uncapped)\s+liabilit(?:y|ies)\b|\bliabilit(?:y|ies)\b.{0,50}\bwithout (?:a )?(?:limit|cap)\b/i,
        label: "Liability may be uncapped or unlimited.",
        severity: "high",
        points: 45,
      },
      {
        pattern: /\b(?:indirect|consequential|punitive|special)\s+damages\b/i,
        label: "The text references indirect, consequential, punitive, or special damages.",
        severity: "medium",
        points: 25,
      },
    ],
  },
  {
    type: "confidentiality",
    title: "Confidentiality",
    matches: /\bconfidential(?:ity)?\b|\bnon[- ]disclosure\b|\bproprietary information\b|\btrade secrets?\b/i,
    risks: [
      {
        pattern: /\b(?:perpetual|indefinite|forever)\b.{0,50}\b(?:confidential|obligation|term)\b|\b(?:confidential|obligation|term)\b.{0,50}\b(?:perpetual|indefinite|forever)\b/i,
        label: "Confidentiality obligations may have no clear end date.",
        severity: "medium",
        points: 25,
      },
      {
        pattern: /\bwithout (?:any )?exceptions\b|\bregardless of (?:how|whether)\b/i,
        label: "The confidentiality language may lack clear exceptions.",
        severity: "medium",
        points: 20,
      },
    ],
  },
];

function getRiskLevel(score) {
  if (score >= 60) {
    return "high";
  }
  if (score >= 30) {
    return "moderate";
  }
  return "low";
}

function splitIntoUnits(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])|(?<=;)\s+/)
    .map((unit) => unit.trim())
    .filter(Boolean);
}

function hasUnnegatedMatch(pattern, text) {
  const globalPattern = new RegExp(
    pattern.source,
    pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
  );
  const matches = [...text.matchAll(globalPattern)];

  return matches.some((match) => {
    const start = Math.max(0, match.index - 80);
    const before = text.slice(start, match.index);
    const after = text.slice(match.index + match[0].length);
    const negatedBefore =
      /\b(?:no|not|never|neither|cannot|can't|isn't|aren't|wasn't|weren't|won't)\b(?:\s+\w+){0,5}\s*$/i.test(
        before,
      ) || /\bneither party\b/i.test(before);
    const negatedAfter =
      /^\s*(?:(?:is|are|was|were|will be|shall be|may be|can be)\s+)?(?:not|excluded|prohibited|disclaimed)\b/i.test(
        after,
      );

    return !negatedBefore && !negatedAfter;
  });
}

export function analyzeContract(text) {
  const units = splitIntoUnits(text);
  const clauses = clauseRules.map((rule) => {
    const matchingUnits = units.filter((unit) => rule.matches.test(unit));
    const excerpt = matchingUnits.join(" ").slice(0, 12000);
    const flags = [];

    if (matchingUnits.length === 0) {
      flags.push({
        label: "No matching clause was detected in the extracted text.",
        severity: "medium",
      });
      return {
        type: rule.type,
        title: rule.title,
        present: false,
        excerpt: "",
        riskScore: 35,
        flags,
      };
    }

    const activeRisks = rule.risks.filter((risk) =>
      matchingUnits.some((unit) => hasUnnegatedMatch(risk.pattern, unit)),
    );
    const riskPoints = activeRisks.reduce((total, risk) => total + risk.points, 0);

    for (const risk of activeRisks) {
      flags.push({ label: risk.label, severity: risk.severity });
    }

    return {
      type: rule.type,
      title: rule.title,
      present: true,
      excerpt,
      riskScore: Math.min(100, riskPoints),
      flags,
    };
  });

  const riskScore = Math.round(
    clauses.reduce((total, clause) => total + clause.riskScore, 0) / clauses.length,
  );

  return {
    riskScore,
    riskLevel: getRiskLevel(riskScore),
    clauses,
    analyzer: "local-rules-v1",
  };
}
