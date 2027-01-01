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

function isHeadingMatch(headingSlug: string, targetSlug: string): boolean {
  if (headingSlug === targetSlug || headingSlug.startsWith(`${targetSlug}-`)) return true;

  const targetSection = /^(\d+)-/.exec(targetSlug)?.[1];
  const headingSection = /^(\d+)-/.exec(headingSlug)?.[1];
  if (!targetSection || targetSection !== headingSection) return false;

  const targetTokens = new Set(targetSlug.split('-').filter((t) => t.length > 0));
  const headingTokens = headingSlug.split('-').filter((t) => t.length > 0);
  return headingTokens.length > 0 && headingTokens.every((token) => targetTokens.has(token));
}

/** Extracts the Markdown body belonging to a given `#anchor` heading, or `null` if absent. */
export function extractAnchorSection(markdown: string, anchor: string): string | null {
  const lines = markdown.split('\n');
  const targetSlug = anchor.toLowerCase();
  let startIdx = -1;
  let headingLevel = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const match = HEADING_LINE_RE.exec((lines[i] ?? '').trim());
    if (!match) continue;
    if (isHeadingMatch(toHeadingSlug(match[2] ?? ''), targetSlug)) {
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

/** Inputs for validating section-level forward-link placement in an owning document. */
export interface ForwardLinkPlacementInput {
  readonly id: string;
  readonly owningDocPath: string;
  readonly owningDocContent: string;
  readonly docAnchor: string | null;
  readonly expectedForwardRef: string;
}

/** Validates that a rule's forward example link is co-located in its owning section (or body). */
export function validateForwardLinkPlacement(input: ForwardLinkPlacementInput): string | null {
  const { id, owningDocPath, owningDocContent, docAnchor, expectedForwardRef } = input;
  const forwardRe = new RegExp(`\\]\\(${escapeRegExp(expectedForwardRef)}\\)`, 'i');

  if (docAnchor && docAnchor.length > 0) {
    const targetSection = extractAnchorSection(owningDocContent, docAnchor);
    if (targetSection === null) {
      return `${id}: docUrl anchor "#${docAnchor}" was not found in "${owningDocPath}".`;
    }
    if (!forwardRe.test(targetSection)) {
      return `${id}: forward link to "${expectedForwardRef}" must be co-located inside section "#${docAnchor}" of "${owningDocPath}".`;
    }
    return null;
  }

  const { body } = splitPreambleAndBody(owningDocContent);
  if (!forwardRe.test(body)) {
    return `${id}: forward link to "${expectedForwardRef}" must appear in the document body of "${owningDocPath}".`;
  }
  return null;
}
