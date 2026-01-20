export interface VegaSpec {
  mark?: string;
  encoding?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface VegaExtractionResult {
  spec: VegaSpec | null;
  isValid: boolean;
  error: string | null;
}

/**
 * Extracts Vega-Lite spec from text that may contain markdown code blocks.
 * Handles partial/incomplete JSON gracefully.
 */
export function extractVegaSpec(text: string): VegaExtractionResult {
  // Try to find JSON within ```json ... ``` code block
  const jsonBlockMatch = text.match(/```json\s*([\s\S]*?)```/);

  let jsonString: string | null = null;

  if (jsonBlockMatch) {
    jsonString = jsonBlockMatch[1].trim();
  } else {
    // Try to find a standalone JSON object (for cases without code blocks)
    const jsonObjectMatch = text.match(/\{[\s\S]*\}/);
    if (jsonObjectMatch) {
      jsonString = jsonObjectMatch[0];
    }
  }

  if (!jsonString) {
    return { spec: null, isValid: false, error: 'No JSON found in text' };
  }

  try {
    const parsed = JSON.parse(jsonString) as VegaSpec;
    const isValid = validateVegaSpec(parsed);

    return {
      spec: parsed,
      isValid,
      error: isValid ? null : 'Invalid Vega spec: missing required fields (mark, encoding)',
    };
  } catch (e) {
    return {
      spec: null,
      isValid: false,
      error: `JSON parse error: ${e instanceof Error ? e.message : 'Unknown error'}`,
    };
  }
}

/**
 * Validates that the spec has required Vega-Lite fields.
 */
function validateVegaSpec(spec: VegaSpec): boolean {
  // Check for required fields: mark and encoding
  if (!spec.mark) {
    return false;
  }

  if (!spec.encoding || typeof spec.encoding !== 'object') {
    return false;
  }

  return true;
}
