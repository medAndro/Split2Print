import { locales } from './locales.js';
import { message } from './messages.js';

// Static information pages use plain text so the renderer can escape all copy.
export const siteInfo = {
  about: Object.fromEntries(locales.map((locale) => [locale, {
    title: message(locale, 'aboutPageTitle'),
    intro: message(locale, 'aboutIntro'),
    sections: [
      [message(locale, 'aboutStoryTitle'), message(locale, 'aboutAudience')],
      [message(locale, 'aboutUseTitle'), message(locale, 'aboutUse')],
    ],
  }])),
  privacy: {
    ko: {
      title: '개인정보처리방침',
      intro: 'Split2Print에서 파일, 편집 설정, 접속 정보와 문의 내용을 어떻게 처리하는지 안내합니다.',
      sections: [
        ['파일과 출력물', '편집기에 추가한 이미지와 PDF는 브라우저에서 처리합니다. Split2Print 서버로 파일을 업로드하지 않습니다. 저장한 PDF와 인쇄 작업은 브라우저와 기기의 다운로드 및 인쇄 기능을 사용합니다.'],
        ['브라우저에 저장하는 설정', '용지 크기와 방향, 여백, 행·열, 배율, 격자 표시, 선택 언어는 다음 방문에 복원할 수 있도록 해당 브라우저의 로컬 저장소에 보관합니다. 이 설정은 서버로 전송하지 않습니다. 브라우저에서 split2print.com의 사이트 데이터를 삭제하면 저장한 설정을 지울 수 있습니다.'],
        ['접속 정보와 용지 추천', 'Cloudflare는 사이트를 제공하는 과정에서 IP 주소 등 접속 정보를 처리합니다. 용지 추천 기능은 Cloudflare가 IP 주소에서 추정한 국가 코드로 기본 용지와 규격 목록 순서를 정합니다. 편집기에는 추천 규격만 전달합니다.'],
        ['광고와 방침 변경', '현재 편집기에는 광고가 표시되지 않습니다. 광고를 도입해 개인정보 처리 방식이 바뀌면 이 페이지에 변경 사항을 안내합니다.'],
        ['이메일 문의와 권리 행사', '이메일로 문의하면 보낸 주소와 메시지, 보낸 첨부를 답변과 후속 처리에 사용합니다. 문의 처리에 필요한 기간 동안 보관하고, 법령에 따라 보관해야 하는 경우에는 해당 기간 동안 보관합니다. 문의 정보의 열람·정정·삭제를 요청하거나 개인정보 관련 문의를 보낼 때는 아래 이메일을 이용해 주세요.'],
      ],
    },
    en: {
      title: 'Privacy policy',
      intro: 'This policy explains how Split2Print handles your files, editor settings, connection information, and messages.',
      sections: [
        ['Files and output', 'Images and PDFs you add to the editor are processed in your browser. Split2Print does not upload these files to its servers. PDF downloads and print jobs use your browser and device’s download and printing features.'],
        ['Settings saved in your browser', 'Your browser’s local storage keeps your paper size and orientation, margins, grid dimensions, zoom, grid visibility, and selected language for future visits. These settings are not sent to the server. You can remove them by clearing site data for split2print.com in your browser.'],
        ['Connection information and paper recommendations', 'Cloudflare processes connection information, including your IP address, to deliver the site. The paper recommendation uses the country code Cloudflare estimates from your IP address to choose the initial paper size and order the available sizes. The editor receives the recommended sizes.'],
        ['Advertising and policy changes', 'The editor currently has no ads. If advertising changes how we handle information, we will describe those changes on this page.'],
        ['Email inquiries and your choices', 'If you email us, we use your address, message, and any attachments to reply and follow up. We keep them for as long as needed to handle your inquiry or for a retention period required by law. Use the address below for privacy questions or to request access to, correction of, or deletion of your inquiry details.'],
      ],
    },
  },
  notices: {
    ko: { title: '공지사항', intro: 'Split2Print의 기능과 변경 사항을 안내합니다.', sections: [
      ['용지 규격 선택과 설정 저장', '용지 설정에서 A4, A3, A5, ISO B4·B5, Letter, Legal을 고를 수 있습니다. 직접 고른 용지, 여백, 언어 등은 같은 브라우저에서 다시 열 때 복원됩니다.'],
    ] },
    en: { title: 'Notices', intro: 'Feature updates for Split2Print.', sections: [
      ['Paper sizes and saved settings', 'Choose from A4, A3, A5, ISO B4 and B5, Letter, and Legal in Paper settings. Your paper, margins, language, and other preferences are restored when you return in the same browser.'],
    ] },
    ja: { title: 'お知らせ', intro: 'ポスター分割印刷の機能や変更点をお知らせします。', sections: [
      ['用紙サイズの選択と設定の保存', '用紙設定で A4、A3、A5、ISO B4・B5、Letter、Legal を選べます。同じブラウザーで開き直すと、用紙、余白、言語などの設定が復元されます。'],
    ] },
    'zh-hans': { title: '公告', intro: '了解海报分割打印的功能和更新。', sections: [
      ['选择纸张尺寸并保存设置', '在纸张设置中可选择 A4、A3、A5、ISO B4 和 B5、Letter 或 Legal。再次使用同一浏览器时，纸张、边距和语言等设置会恢复。'],
    ] },
    es: { title: 'Novedades', intro: 'Funciones y cambios de Impresión en mosaico.', sections: [
      ['Tamaños de papel y ajustes guardados', 'En los ajustes de papel puedes elegir A4, A3, A5, B4 y B5 ISO, Letter o Legal. El mismo navegador recupera tus preferencias de papel, márgenes e idioma cuando vuelves.'],
    ] },
    'pt-br': { title: 'Novidades', intro: 'Recursos e atualizações da Impressão de pôster.', sections: [
      ['Tamanhos de papel e preferências salvas', 'Nas configurações de papel, escolha A4, A3, A5, B4 e B5 ISO, Letter ou Legal. O mesmo navegador recupera as preferências de papel, margens e idioma quando você volta.'],
    ] },
  },
  guide: {
    ko: { title: '분할 인쇄 사용 가이드', intro: '큰 그림이나 PDF를 여러 장의 종이에 나눠 인쇄한 뒤 이어 붙여 보세요.', sections: [
      ['용지와 격자 설정', '프린터에 넣은 용지와 같은 크기, 방향을 고릅니다. 예를 들어 2행 2열로 설정하면 위아래 두 장, 좌우 두 장으로 배치됩니다.'],
      ['파일 배치', '파일 추가에서 이미지 또는 PDF를 불러옵니다. 작업판에서 파일을 끌어 위치를 맞춥니다. 모서리를 끌면 비율을 유지하고, 변 가운데를 끌면 한 방향만 늘리거나 줄일 수 있습니다.'],
      ['여백 확인과 인쇄', '프린터가 가장자리 5 mm를 인쇄하지 못한다면 인쇄 여백 설정에서 각 방향을 5 mm로 맞춰 봅니다. 미리보기에서 잘리는 부분을 확인한 뒤 PDF 저장 또는 인쇄를 누릅니다. 인쇄 창에서 같은 용지 규격을 고르고 실제 크기 또는 100% 배율로 출력합니다.'],
    ] },
    en: { title: 'How to print across multiple sheets', intro: 'Split a large image or PDF across sheets, then join the printed pages together.', sections: [
      ['Set up the paper and grid', 'Choose the size and orientation of the paper in your printer. A grid with 2 rows and 2 columns gives you two sheets down and two across.'],
      ['Place your file', 'Use Add files to open an image or PDF. Drag the file to position it. Drag a corner to keep its proportions, or drag the middle of an edge to resize in one direction.'],
      ['Check the margins and print', 'If your printer leaves 5 mm unprinted along every edge, enter 5 mm on each side in Print margins. Check the preview, then save a PDF or print. In the print dialog, choose the same paper size and use Actual size or 100% scaling.'],
    ] },
    ja: { title: '分割印刷の使い方', intro: '大きな画像や PDF を複数の用紙に印刷し、あとで貼り合わせる方法です。', sections: [
      ['用紙とグリッドを設定', 'プリンターに入れた用紙のサイズと向きを選びます。2 行 2 列なら、縦に 2 枚、横に 2 枚の配置になります。'],
      ['ファイルを配置', 'ファイル追加から画像や PDF を開き、作業画面でドラッグして配置します。角をドラッグすると縦横比を保ち、辺の中央をドラッグすると一方向だけ調整できます。'],
      ['余白を確認して印刷', 'プリンターが用紙の端から 5 mm を印刷できない場合は、印刷余白を各辺 5 mm に設定します。プレビューを確認して PDF 保存または印刷を選びます。印刷画面では同じ用紙サイズと実際のサイズまたは倍率 100% を選びます。'],
    ] },
    'zh-hans': { title: '分割打印使用指南', intro: '把大图片或 PDF 分到多张纸上打印，再把打印好的页面拼在一起。', sections: [
      ['设置纸张和网格', '选择与打印机中纸张相同的尺寸和方向。设置 2 行 2 列后，纵向和横向各有两张纸。'],
      ['摆放文件', '添加图片或 PDF 后，在工作区拖动文件调整位置。拖动角点可保持宽高比，拖动边缘中点可只调整一个方向。'],
      ['检查边距并打印', '如果打印机四边各有 5 mm 无法打印，请在打印边距里将四边设为 5 mm。检查预览后保存 PDF 或直接打印，并在打印对话框中选择相同的纸张尺寸和实际大小或 100% 缩放。'],
    ] },
    es: { title: 'Cómo imprimir en varias hojas', intro: 'Divide una imagen grande o un PDF en varias hojas y únelas después de imprimir.', sections: [
      ['Configura el papel y la cuadrícula', 'Elige el mismo tamaño y orientación que el papel de la impresora. Con 2 filas y 2 columnas tendrás dos hojas de alto y dos de ancho.'],
      ['Coloca el archivo', 'Añade una imagen o un PDF y arrástralo hasta la posición deseada. Arrastra una esquina para conservar las proporciones o el centro de un borde para cambiar una sola dimensión.'],
      ['Revisa los márgenes e imprime', 'Si la impresora deja 5 mm sin imprimir en cada borde, configura un margen de 5 mm en cada lado. Revisa la vista previa y guarda un PDF o imprime. En el diálogo de impresión, usa el mismo tamaño de papel y la escala del 100 % o tamaño real.'],
    ] },
    'pt-br': { title: 'Como imprimir em várias folhas', intro: 'Divida uma imagem grande ou um PDF em várias folhas e junte as páginas depois de imprimir.', sections: [
      ['Configure o papel e a grade', 'Escolha o tamanho e a orientação do papel na impressora. Uma grade de 2 linhas por 2 colunas tem duas folhas na altura e duas na largura.'],
      ['Posicione o arquivo', 'Adicione uma imagem ou PDF e arraste o arquivo até a posição desejada. Arraste um canto para manter as proporções ou o centro de uma borda para mudar uma única dimensão.'],
      ['Confira as margens e imprima', 'Se a impressora deixar 5 mm sem impressão em todas as bordas, defina 5 mm de margem em cada lado. Confira a prévia e salve o PDF ou imprima. Na janela de impressão, selecione o mesmo papel e tamanho real ou escala de 100%.'],
    ] },
  },
};
