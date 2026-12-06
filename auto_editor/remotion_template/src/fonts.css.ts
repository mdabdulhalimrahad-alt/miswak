import {staticFile} from 'remotion';
const faces: [string, string, number][] = [
 ['Hind Siliguri','HindSiliguri-Regular.ttf',400],['Hind Siliguri','HindSiliguri-Medium.ttf',500],
 ['Hind Siliguri','HindSiliguri-SemiBold.ttf',600],['Hind Siliguri','HindSiliguri-Bold.ttf',700],
 ['Poppins','Poppins-Regular.ttf',400],['Poppins','Poppins-Medium.ttf',500],['Poppins','Poppins-SemiBold.ttf',600],['Poppins','Poppins-Bold.ttf',700],
];
export const fontCss = faces.map(([f,file,w])=>`@font-face{font-family:'${f}';src:url('${staticFile('fonts/'+file)}') format('truetype');font-weight:${w};font-display:block}`).join('\n')
 + `\n@font-face{font-family:'Noto Sans Bengali';src:url('${staticFile('fonts/NotoSansBengali.ttf')}') format('truetype');font-weight:100 900}`;
