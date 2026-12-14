import test from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import { extractDocxText } from "../utils/extractDocxText.js";

const makeDocx = (xml) => {
  const name = Buffer.from("word/document.xml");
  const data = deflateRawSync(Buffer.from(xml));
  const local = Buffer.alloc(30 + name.length);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(8, 8);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(Buffer.byteLength(xml), 22);
  local.writeUInt16LE(name.length, 26);
  name.copy(local, 30);

  const central = Buffer.alloc(46 + name.length);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(8, 10);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(Buffer.byteLength(xml), 24);
  central.writeUInt16LE(name.length, 28);
  name.copy(central, 46);

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(1, 8);
  eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(central.length, 12);
  eocd.writeUInt32LE(local.length + data.length, 16);
  return Buffer.concat([local, data, central, eocd]);
};

test("extracts paragraphs, tabs, line breaks and XML entities from DOCX", () => {
  const xml = '<w:document xmlns:w="urn:w"><w:body><w:p><w:r><w:t>Shivendra &amp; React</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>Node.js</w:t></w:r></w:p><w:p><w:r><w:t>Built APIs</w:t></w:r><w:br/><w:r><w:t>Used MongoDB</w:t></w:r></w:p></w:body></w:document>';
  assert.equal(extractDocxText(makeDocx(xml)), "Shivendra & React Node.js\nBuilt APIs\nUsed MongoDB");
});

test("rejects invalid DOCX archives", () => {
  assert.throws(() => extractDocxText(Buffer.from("not a zip archive")), /Invalid DOCX archive/);
});
