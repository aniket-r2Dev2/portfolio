// Keep authored copy and imported contribution titles free of em dashes.
const codePoint=8212;
const forms=[String.fromCodePoint(codePoint),'&md'+'ash;','&#0*'+codePoint+';?','&#x0*'+codePoint.toString(16)+';?'];
const pattern=()=>new RegExp(forms.join('|'),'giu');
export const hasEmDash=text=>pattern().test(text);
export const normalizeCopy=text=>text.replace(new RegExp('\\s*(?:'+forms.join('|')+')\\s*','giu'),': ');
