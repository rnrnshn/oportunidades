import { execFile } from 'node:child_process'

const PDFKIT_EXTRACTOR = `
import Foundation
import PDFKit

let data = FileHandle.standardInput.readDataToEndOfFile()
if let document = PDFDocument(data: data), !document.isLocked {
    print(document.string ?? "")
}
`

export function extractLocalPdfText(pdf: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile('/usr/bin/swift', ['-e', PDFKIT_EXTRACTOR], {
      encoding: 'utf8',
      maxBuffer: 1_000_000,
      timeout: 15_000,
    }, (error, stdout) => {
      if (error) reject(error)
      else resolve(stdout)
    })
    child.stdin?.on('error', reject)
    child.stdin?.end(pdf)
  })
}
