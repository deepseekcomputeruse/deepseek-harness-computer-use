// Shared by the actual Office.js task pane and contract tests. No arbitrary code execution.
export async function officeAction(kind, action, args, api = globalThis) {
  if (kind === 'excel') return api.Excel.run(async context => {
    const sheets = context.workbook.worksheets;
    if (action === 'worksheets') { sheets.load('items/name'); await context.sync(); return { sheets:sheets.items.map(s=>s.name) }; }
    if (!['readRange','writeRange'].includes(action)) throw Error('Unsupported Excel action');
    if (typeof args.sheet !== 'string' || !/^[A-Z]{1,3}[1-9][0-9]{0,6}(?::[A-Z]{1,3}[1-9][0-9]{0,6})?$/i.test(args.address)) throw Error('Supply a sheet name and bounded A1 address');
    const range = sheets.getItem(args.sheet).getRange(args.address);
    range.load('rowCount,columnCount'); await context.sync();
    if (range.rowCount * range.columnCount > 10000) throw Error('Choose at most 10,000 cells');
    if (action === 'writeRange') {
      if (!Array.isArray(args.values) || args.values.length !== range.rowCount || args.values.some(row => !Array.isArray(row) || row.length !== range.columnCount || row.some(v => !['string','number','boolean'].includes(typeof v) || (typeof v==='number'&&!Number.isFinite(v))))) throw Error('Values must match the range dimensions');
      // Formula execution is a separate capability, not an implicit side effect of writing text.
      range.values = args.values.map(row => row.map(v => typeof v==='string' && /^[=+@-]/.test(v) ? "'"+v : v));
      await context.sync(); return {written:true, sheet:args.sheet,address:args.address};
    }
    range.load('address,values,text,formulas'); await context.sync();
    return { address:range.address,values:range.values,text:range.text,formulas:range.formulas };
  });
  if (kind === 'word') return api.Word.run(async context => {
    if (action === 'readDocument') { context.document.body.load('text'); await context.sync(); const text=context.document.body.text; return {text:text.slice(0,200000),truncated:text.length>200000}; }
    if (action !== 'insertText' || typeof args.text !== 'string' || args.text.length > 50000 || !['Start','End'].includes(args.location)) throw Error('Supply up to 50,000 characters and Start or End');
    context.document.body.insertText(args.text,args.location); await context.sync(); return {inserted:true};
  });
  throw Error('Unsupported Office host');
}
