import { dirname, join } from "node:path";

const words = (s: string) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
  .trim().split(/\s+/).filter(Boolean).length;
const slug = (s: string) => s.toLowerCase().replace(/[^\p{L}\d _-]/gu, "").replaceAll(" ", "-");
const seconds = (s: string) => Number(s.slice(3,5))*60 + Number(s.slice(6));

export function checkSubmission(read: (file: string) => string | undefined) {
  const errors: string[] = [], pending: string[] = [];
  const files = ["README.md", "docs/M6A_EVIDENCE.md", "docs/M6A_VIDEO.md",
    "docs/M6A_ARTICLE.md", "docs/M6B_HANDOFF.md", "docs/M6B.en.vtt",
    "docs/evidence/LOG.md", "docs/ROADMAP.md", "docs/HACKATHON.md"];
  const docs = files.map(file => {
    const text = read(file)?.replaceAll("\r\n", "\n") ?? "";
    if (!text.trim()) errors.push("Missing " + file);
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:/.test(link)) continue;
      const [path, anchor] = link.split("#");
      const target = path ? read(join(dirname(file), path)) : text;
      if (target === undefined || (anchor && !Array.from(target.matchAll(/^#+ (.+)$/gm))
        .some(m => slug(m[1]) === anchor))) errors.push(file + " broken link " + link);
    }
    return text;
  });
  const [, , video, article, form, captions] = docs;
  const count = words(article.replace(/^#.*$/gm,""));
  if (count < 500) errors.push("Article below 500 words");
  if (!article.includes("#social-good")) errors.push("Missing category");
  if (/TODO|TBD|\[insert|editorial checklist/i.test(article)) errors.push("Editorial text in article");
  const speech = Array.from(video.matchAll(/^> (.+)$/gm), m => m[1]).join(" ");
  if (!speech.startsWith("I built RescueLab for the AWS Amplify Your Ideas competition.")
    || !/^#AWSAmplifyCompetition /m.test(video)) errors.push("Missing video disclosure");
  const [header,...blocks] = captions.trim().split(/\n\n+/);
  let end = 0;
  const spoken = blocks.map(block => {
    const [range,...lines] = block.split("\n");
    const [a,b] = range.split(" --> ");
    if (![a,b].every(t => /^00:[0-5]\d:[0-5]\d\.\d{3}$/.test(t))
      || seconds(a)<end || seconds(b)<=seconds(a) || seconds(b)>=180
      || !lines.length || lines.length>2 || lines.some(s=>s.length>48)) {
      errors.push("Invalid cue " + range);
    } else end = seconds(b);
    return lines.join(" ");
  }).join(" ");
  if (header !== "WEBVTT" || !speech || spoken !== speech) errors.push("Caption/script mismatch");
  for (const field of ["Scenario","Pilot","Usage","Gross","Credits","Net","Rights","App","Repo","Video"]) {
    const value = form.split("\n").find(s=>s.startsWith("| "+field+" |"))?.split("|")[2]?.trim();
    if (!value || /^(open|tbd|todo)$/i.test(value)) pending.push(field);
    else if (["App","Repo","Video"].includes(field)
      && (!/^https:\/\/\S+$/.test(value) || !article.includes(value))) pending.push(field);
  }
  return { errors, pending, words: count, cues: blocks.length, seconds: end };
}

export function submissionFails(result: ReturnType<typeof checkSubmission>, strict: boolean) {
  return result.errors.length > 0 || (strict && result.pending.length > 0);
}
