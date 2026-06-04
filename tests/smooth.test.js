const fs = require('fs');
const path = require('path');

// Read the function from index.html to test it
const htmlContent = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf8');
const index = htmlContent.indexOf('function smooth(id)');
let smoothFunctionBody = '';
if (index !== -1) {
    const start = htmlContent.substring(index);
    // Find the bounds of the function body
    const firstBrace = start.indexOf('{');
    const lastBrace = start.indexOf('}', start.indexOf('}') + 1);
    smoothFunctionBody = start.substring(firstBrace + 1, lastBrace);
} else {
    throw new Error("Could not find smooth function in index.html");
}

describe('smooth(id)', () => {
  beforeEach(() => {
    // Clear DOM and any mocks before each test
    document.body.innerHTML = '';
    jest.clearAllMocks();

    // Evaluate the function in the current global scope
    global.smooth = new Function('id', smoothFunctionBody);
  });

  afterEach(() => {
    delete global.smooth;
  });

  it('should scroll an element into view smoothly if it exists', () => {
    const div = document.createElement('div');
    div.id = 'test-id';
    document.body.appendChild(div);

    div.scrollIntoView = jest.fn();

    smooth('test-id');

    expect(div.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
  });

  it('should not throw an error if the element does not exist', () => {
    expect(() => {
      smooth('non-existent-id');
    }).not.toThrow();
  });
});
