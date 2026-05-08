(() => {
    const original = document.getElementById('text-original');
    const modified = document.getElementById('text-modified');
    const output = document.getElementById('diff-output');
    const stats = document.getElementById('diff-stats');

    function escapeHTML(str) {
        return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function lcs(a, b) {
        const m = a.length, n = b.length;
        const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
        const result = [];
        let i = m, j = n;
        while (i > 0 && j > 0) {
            if (a[i - 1] === b[j - 1]) {
                result.unshift({ type: 'unchanged', value: a[i - 1] });
                i--; j--;
            } else if (dp[i - 1][j] > dp[i][j - 1]) {
                result.unshift({ type: 'removed', value: a[i - 1] });
                i--;
            } else {
                result.unshift({ type: 'added', value: b[j - 1] });
                j--;
            }
        }
        while (i > 0) { result.unshift({ type: 'removed', value: a[--i] }); }
        while (j > 0) { result.unshift({ type: 'added', value: b[--j] }); }
        return result;
    }

    document.getElementById('btn-compare').addEventListener('click', () => {
        const aLines = original.value.split('\n');
        const bLines = modified.value.split('\n');
        const diff = lcs(aLines, bLines);

        let added = 0, removed = 0;
        let html = '';
        let lineNum = 0;

        diff.forEach(d => {
            lineNum++;
            const cls = d.type;
            const prefix = d.type === 'added' ? '+' : d.type === 'removed' ? '-' : ' ';
            if (d.type === 'added') added++;
            if (d.type === 'removed') removed++;
            html += '<div class="diff-line ' + cls + '"><span class="line-num">' + lineNum + '</span>' + prefix + ' ' + escapeHTML(d.value) + '</div>';
        });

        output.innerHTML = html || '<div class="diff-line unchanged" style="padding:1rem;text-align:center;">No differences found.</div>';
        stats.textContent = '+' + added + ' added, -' + removed + ' removed';
    });

    document.getElementById('btn-swap').addEventListener('click', () => {
        const tmp = original.value;
        original.value = modified.value;
        modified.value = tmp;
    });

    document.getElementById('btn-clear').addEventListener('click', () => {
        original.value = '';
        modified.value = '';
        output.innerHTML = '';
        stats.textContent = '';
    });
})();
