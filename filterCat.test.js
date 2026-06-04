const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('filterCat', () => {
    let window;
    let document;

    beforeEach(() => {
        // Read the actual file
        const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');

        // Extract JUST the filterCat function string
        const match = html.match(/function filterCat\s*\([\s\S]*?\}\s*(?=var currentAudio)/);
        const filterCatFuncStr = match ? match[0] : '';

        // Setup JSDOM
        const dom = new JSDOM(`<!DOCTYPE html><html><body></body></html>`, { runScripts: "dangerously" });
        window = dom.window;
        document = window.document;

        // Inject the function
        if (filterCatFuncStr) {
            window.eval(filterCatFuncStr);
        } else {
            console.error("Could not extract filterCat function!");
        }
    });

    test('should define filterCat', () => {
        expect(typeof window.filterCat).toBe('function');
    });

    test('should show all cards when cat is "all"', () => {
        document.body.innerHTML = `
            <button class="fb on" id="btn-all">All</button>
            <button class="fb" id="btn-vocal">Vocal</button>

            <div class="tcard" data-cat="vocal">Card 1</div>
            <div class="tcard" data-cat="instrumental">Card 2</div>
            <div class="tcard" data-cat="vocal pop">Card 3</div>

            <span id="track-count-n">0</span>
        `;

        const btnAll = document.getElementById('btn-all');
        window.filterCat(btnAll, 'all');

        const cards = document.querySelectorAll('.tcard');
        expect(cards[0].style.display).toBe('block');
        expect(cards[1].style.display).toBe('block');
        expect(cards[2].style.display).toBe('block');

        expect(document.getElementById('track-count-n').textContent).toBe('3');
        expect(btnAll.classList.contains('on')).toBe(true);
    });

    test('should filter cards by exact category match', () => {
        document.body.innerHTML = `
            <button class="fb" id="btn-all">All</button>
            <button class="fb" id="btn-vocal">Vocal</button>

            <div class="tcard" data-cat="vocal">Card 1</div>
            <div class="tcard" data-cat="instrumental">Card 2</div>
            <div class="tcard" data-cat="vocal pop">Card 3</div>

            <span id="track-count-n">0</span>
        `;

        const btnVocal = document.getElementById('btn-vocal');
        window.filterCat(btnVocal, 'vocal');

        const cards = document.querySelectorAll('.tcard');
        expect(cards[0].style.display).toBe('block');
        expect(cards[1].style.display).toBe('none');
        expect(cards[2].style.display).toBe('block');

        expect(document.getElementById('track-count-n').textContent).toBe('2');
        expect(btnVocal.classList.contains('on')).toBe(true);
    });

    test('should remove "on" class from all other buttons', () => {
        document.body.innerHTML = `
            <button class="fb on" id="btn-all">All</button>
            <button class="fb on" id="btn-vocal">Vocal</button>
            <button class="fb" id="btn-inst">Inst</button>

            <div class="tcard" data-cat="instrumental">Card 1</div>

            <span id="track-count-n">0</span>
        `;

        const btnInst = document.getElementById('btn-inst');
        window.filterCat(btnInst, 'instrumental');

        expect(document.getElementById('btn-all').classList.contains('on')).toBe(false);
        expect(document.getElementById('btn-vocal').classList.contains('on')).toBe(false);
        expect(btnInst.classList.contains('on')).toBe(true);
    });

    test('should handle missing data-cat safely', () => {
        document.body.innerHTML = `
            <button class="fb" id="btn-all">All</button>
            <div class="tcard">Card without cat</div>
            <span id="track-count-n">0</span>
        `;
        const btnAll = document.getElementById('btn-all');
        expect(() => {
            window.filterCat(btnAll, 'all');
        }).not.toThrow();

        const cards = document.querySelectorAll('.tcard');
        expect(cards[0].style.display).toBe('block');
    });

    test('should filter out cards missing data-cat when searching for specific category', () => {
        document.body.innerHTML = `
            <button class="fb" id="btn-vocal">Vocal</button>
            <div class="tcard">Card without cat</div>
            <div class="tcard" data-cat="vocal">Card with cat</div>
            <span id="track-count-n">0</span>
        `;
        const btnVocal = document.getElementById('btn-vocal');
        window.filterCat(btnVocal, 'vocal');

        const cards = document.querySelectorAll('.tcard');
        expect(cards[0].style.display).toBe('none');
        expect(cards[1].style.display).toBe('block');
    });
});
