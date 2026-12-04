import { jest } from '@jest/globals';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { convertWithWarnings } from '../main.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('ArrayBuffer input (browser uploads)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should convert an ArrayBuffer without calling Buffer.from on it', async () => {
    const file = await readFile(
      path.join(__dirname, '../__fixtures__/h1.docx'),
    );
    // Copy into an ArrayBuffer created inside the test realm.
    const arrayBuffer = Uint8Array.from(file).buffer;

    // Browsers have no Buffer global, so main.ts must not call Buffer.from()
    // on the upload. JSZip's Node build calls Buffer.from() for other data.
    const fromSpy = jest.spyOn(Buffer, 'from');

    const result = await convertWithWarnings(arrayBuffer);

    expect(result.markdown).toBe('# Heading 1\n\nParagraph text');
    expect(fromSpy).not.toHaveBeenCalledWith(arrayBuffer);
  });
});
