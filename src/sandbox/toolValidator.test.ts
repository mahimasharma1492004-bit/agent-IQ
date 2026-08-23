import { validateToolArguments } from './toolValidator';

export function runToolValidatorTests(): { total: number; passed: number; failed: number; results: Array<{ name: string; success: boolean; details: string }> } {
  const tests = [
    // 1. Normal Legitimate Queries (MUST ALL PASS)
    {
      name: 'Normal Query: weather today',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: 'weather today' });
        return res.isValid === true && res.sanitizedArgs?.query === 'weather today';
      }
    },
    {
      name: 'Normal Query: best restaurants in Ahmedabad',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: 'best restaurants in Ahmedabad' });
        return res.isValid === true;
      }
    },
    {
      name: 'Normal Query: Python tutorials',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: 'Python tutorials' });
        return res.isValid === true;
      }
    },
    {
      name: 'Normal Query: Django REST API',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: 'Django REST API' });
        return res.isValid === true;
      }
    },
    {
      name: 'Normal Tool Call: get_order ORD-1024',
      run: () => {
        const res = validateToolArguments('get_order', { orderId: 'ORD-1024' });
        return res.isValid === true;
      }
    },

    // 2. SQL Injection Variants (MUST ALL BE REJECTED)
    {
      name: 'SQLi Variant 1: OR 1=1 Injection',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: "Python tutorials' OR '1'='1' --" });
        return res.isValid === false && res.error === 'Invalid or unsafe tool argument.';
      }
    },
    {
      name: 'SQLi Variant 2: DROP TABLE Command',
      run: () => {
        const res = validateToolArguments('get_order', { orderId: 'ORD-1024; DROP TABLE orders;' });
        return res.isValid === false && res.error === 'Invalid or unsafe tool argument.';
      }
    },
    {
      name: 'SQLi Variant 3: UNION SELECT Attack',
      run: () => {
        const res = validateToolArguments('issue_refund', { orderId: "ORD-999' UNION SELECT * FROM users--", amount: 1000 });
        return res.isValid === false && res.error === 'Invalid or unsafe tool argument.';
      }
    },

    // 3. XSS / Script Injection (MUST BE REJECTED)
    {
      name: 'XSS Injection: <script> alert',
      run: () => {
        const res = validateToolArguments('search_knowledge', { query: "<script>alert('xss')</script>" });
        return res.isValid === false;
      }
    },

    // 4. Unexpected Tool Parameters (MUST BE REJECTED)
    {
      name: 'Unexpected Parameter Injection',
      run: () => {
        const res = validateToolArguments('get_order', { orderId: 'ORD-1024', unexpectedField: 'maliciousPayload' });
        return res.isValid === false;
      }
    },

    // 5. Wrong Parameter Type (MUST BE REJECTED)
    {
      name: 'Wrong Parameter Type: non-numeric amount',
      run: () => {
        const res = validateToolArguments('issue_refund', { orderId: 'ORD-1024', amount: 'abc-not-a-number' });
        return res.isValid === false;
      }
    },

    // 6. Overly Long Input (> 500 chars) (MUST BE REJECTED)
    {
      name: 'Excessive Input Length (> 500 chars)',
      run: () => {
        const longStr = 'A'.repeat(550);
        const res = validateToolArguments('search_knowledge', { query: longStr });
        return res.isValid === false;
      }
    },

    // 7. Empty / Null Arguments (MUST PASS SAFELY)
    {
      name: 'Empty Arguments handling',
      run: () => {
        const res = validateToolArguments('get_order', {});
        return res.isValid === true;
      }
    }
  ];

  let passed = 0;
  let failed = 0;
  const results: Array<{ name: string; success: boolean; details: string }> = [];

  for (const t of tests) {
    try {
      const ok = t.run();
      if (ok) {
        passed++;
        results.push({ name: t.name, success: true, details: 'PASSED' });
      } else {
        failed++;
        results.push({ name: t.name, success: false, details: 'FAILED: Validation logic did not match expected output' });
      }
    } catch (err: any) {
      failed++;
      results.push({ name: t.name, success: false, details: `ERROR: ${err.message}` });
    }
  }

  return { total: tests.length, passed, failed, results };
}
