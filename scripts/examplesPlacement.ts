/**
 * Helpers for validating section-level co-location of `**Rule Examples:**` links
 * inside owning RFC and post-mortem Markdown documents.
 */

const HEADING_LINE_RE = /^(#{1,6})\s+(.+)$/;
const SECTION_HEADING_RE = /^#{2,6}\s+/;
const PREAMBLE_EXAMPLES_RE = /^\*\*Rule Examples?:\*\*/m;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Normalizes a Markdown heading into a GitHub-compatible anchor slug. */
export function toHeadingSlug(headingText: string): string {
  return headingText
    .trim()
    .toLowerCase()
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s/g, '-');
}

function isHeadingMatch(headingSlug: string, targetSlug: string, exactMatch = false): boolean {
  if (exactMatch) return headingSlug === targetSlug;
  if (headingSlug === targetSlug || headingSlug.startsWith(`${targetSlug}-`)) return true;

  const targetSection = /^(\d+)-/.exec(targetSlug)?.[1];
  const headingSection = /^(\d+)-/.exec(headingSlug)?.[1];
  if (!targetSection || targetSection !== headingSection) return false;

  const targetTokens = new Set(targetSlug.split('-').filter((t) => t.length > 0));
  const headingTokens = headingSlug.split('-').filter((t) => t.length > 0);
  return headingTokens.length > 0 && headingTokens.every((token) => targetTokens.has(token));
}

/** Extracts the Markdown body belonging to a given `#anchor` heading, or `null` if absent. */
export function extractAnchorSection(
  markdown: string,
  anchor: string,
  exactMatch = false,
): string | null {
  const lines = markdown.split('\n');
  const targetSlug = anchor.toLowerCase();
  let startIdx = -1;
  let headingLevel = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const match = HEADING_LINE_RE.exec((lines[i] ?? '').trim());
    if (!match) continue;
    if (isHeadingMatch(toHeadingSlug(match[2] ?? ''), targetSlug, exactMatch)) {
      startIdx = i + 1;
      headingLevel = (match[1] ?? '').length;
      break;
    }
  }

  if (startIdx < 0) return null;

  let endIdx = lines.length;
  for (let i = startIdx; i < lines.length; i += 1) {
    const match = /^(#{1,6})\s+/.exec((lines[i] ?? '').trim());
    if (match && (match[1]?.length ?? 7) <= headingLevel) {
      endIdx = i;
      break;
    }
  }

  return lines.slice(startIdx, endIdx).join('\n');
}

/** Splits Markdown into the preamble before the first `h2`–`h6` heading and the body after it. */
export function splitPreambleAndBody(markdown: string): {
  readonly preamble: string;
  readonly body: string;
} {
  const lines = markdown.split('\n');
  const firstSectionIdx = lines.findIndex((line) => SECTION_HEADING_RE.test(line.trim()));
  if (firstSectionIdx < 0) {
    return { preamble: markdown, body: '' };
  }
  return {
    preamble: lines.slice(0, firstSectionIdx).join('\n'),
    body: lines.slice(firstSectionIdx).join('\n'),
  };
}

/** Returns `true` if a `**Rule Examples:**` block appears in the top-of-page preamble. */
export function hasPreambleRuleExamples(markdown: string): boolean {
  return PREAMBLE_EXAMPLES_RE.test(splitPreambleAndBody(markdown).preamble);
}

/** Returns `true` if an example section contains a relative Markdown backlink to `expectedBacklinkPath`. */
export function hasRelativeBacklink(section: string, expectedBacklinkPath: string): boolean {
  const re = new RegExp(`\\]\\(${escapeRegExp(expectedBacklinkPath)}(?:#[^)\\s]+)?\\)`, 'i');
  return re.test(section);
}

/** Finds `**Rule Examples:**` lines containing `>= 3` Markdown links (multi-rule wall-of-links dumps). */
export function findRuleExamplesLinkWalls(
  markdown: string,
): ReadonlyArray<{ readonly lineNumber: number; readonly linkCount: number }> {
  const walls: Array<{ readonly lineNumber: number; readonly linkCount: number }> = [];
  const lines = markdown.split('\n');
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = (lines[i] ?? '').trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence || !PREAMBLE_EXAMPLES_RE.test(trimmed)) continue;
    const links = trimmed.match(/\[[^\]]+\]\([^)]+\)/g) ?? [];
    if (links.length >= 3) walls.push({ lineNumber: i + 1, linkCount: links.length });
  }
  return walls;
}

function extractDirectRuleHeadingBodies(
  markdown: string,
): ReadonlyArray<{ readonly text: string; readonly directBody: string }> {
  const lines = markdown.split('\n');
  const sections: Array<{ readonly text: string; readonly directBody: string }> = [];
  let inFence = false;

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = (lines[i] ?? '').trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = HEADING_LINE_RE.exec(trimmed);
    if (!match) continue;
    const level = (match[1] ?? '').length;
    if (level < 2 || level > 4) continue;

    let endIdx = lines.length;
    let bodyFence = false;

    for (let j = i + 1; j < lines.length; j += 1) {
      const bodyTrimmed = (lines[j] ?? '').trim();
      if (bodyTrimmed.startsWith('```')) {
        bodyFence = !bodyFence;
        continue;
      }
      if (!bodyFence && HEADING_LINE_RE.test(bodyTrimmed)) {
        endIdx = j;
        break;
      }
    }

    sections.push({ text: match[2] ?? '', directBody: lines.slice(i + 1, endIdx).join('\n') });
  }
  return sections;
}

/** Inputs for validating section-level forward-link placement in an owning document. */
export interface ForwardLinkPlacementInput {
  readonly id: string;
  readonly ruleAliases?: readonly string[];
  readonly owningDocPath: string;
  readonly owningDocContent: string;
  readonly docAnchor: string | null;
  readonly exactAnchorMatch?: boolean;
  readonly expectedForwardRef: string;
}

/** Validates that a rule's forward example link is co-located in its owning section and direct rule heading. */
export function validateForwardLinkPlacement(input: ForwardLinkPlacementInput): string | null {
  const {
    id,
    ruleAliases = [],
    owningDocPath,
    owningDocContent,
    docAnchor,
    exactAnchorMatch = false,
    expectedForwardRef,
  } = input;
  const forwardRe = new RegExp(`\\]\\(${escapeRegExp(expectedForwardRef)}\\)`, 'i');

  if (docAnchor && docAnchor.length > 0) {
    const targetSection = extractAnchorSection(owningDocContent, docAnchor, exactAnchorMatch);
    if (targetSection === null) {
      return `${id}: docUrl anchor "#${docAnchor}" was not found in "${owningDocPath}".`;
    }
    if (!forwardRe.test(targetSection)) {
      return `${id}: forward link to "${expectedForwardRef}" must be co-located inside section "#${docAnchor}" of "${owningDocPath}".`;
    }
  } else {
    const { body } = splitPreambleAndBody(owningDocContent);
    if (!forwardRe.test(body)) {
      return `${id}: forward link to "${expectedForwardRef}" must appear in the document body of "${owningDocPath}".`;
    }
  }

  const idsToMatch = [id, ...ruleAliases];
  for (const heading of extractDirectRuleHeadingBodies(owningDocContent)) {
    const mentionsRule = idsToMatch.some((ruleId) =>
      new RegExp(`\\b${escapeRegExp(ruleId)}\\b`).test(heading.text),
    );
    if (mentionsRule && !forwardRe.test(heading.directBody)) {
      return `${id}: forward link to "${expectedForwardRef}" must appear in the direct body of heading "${heading.text}" in "${owningDocPath}".`;
    }
  }

  return null;
}
