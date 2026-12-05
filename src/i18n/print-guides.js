import { koreanPrintGuide } from './ko-print-guide.js';
import { expansionGuides } from './expansion-content.js';

const screenshotHeights = {
  en: [220, 271, 626],
  ja: [229, 286, 638],
  'zh-hans': [229, 240, 638],
  es: [220, 271, 626],
  'pt-br': [220, 317, 626],
  de: [220, 317, 626],
  fr: [236, 271, 626],
  ru: [245, 326, 636],
  it: [236, 271, 626],
  id: [220, 317, 626],
  nl: [245, 280, 636],
  pl: [245, 326, 636],
  tr: [245, 280, 636],
};

function translatedGuide(locale, { title, intro, sections, images }) {
  const [paper, placement, preview, printing] = sections;
  const [paperHeight, placementHeight, previewHeight] = screenshotHeights[locale];
  return {
    title,
    intro,
    sections: [
      [...paper, [{ image: `paper-settings-${locale}.webp`, width: 319, height: paperHeight, alt: images.paper }]],
      [...placement, [
        {
          image: 'place-layer.gif', stillImage: 'place-layer-ko.png', width: 600, height: 432,
          alt: images.dragging, caption: images.draggingCaption,
        },
        { image: `layer-placement-${locale}.webp`, width: 319, height: placementHeight, alt: images.placement },
      ]],
      [...preview, [{
        image: `print-preview-${locale}.webp`, width: 632, height: previewHeight,
        alt: images.preview, caption: images.pageOrder,
      }]],
      [...printing, [{ image: 'assembled-poster-ko.webp', width: 600, height: 400, alt: images.assembly }]],
    ],
  };
}

const translations = {
  de: {
    title: 'Ein Poster auf mehreren Blättern drucken',
    intro: 'Drucke ein großes Bild oder eine PDF-Datei mit einem normalen Drucker auf mehreren Blättern und klebe sie zu einem Poster zusammen. In diesem Beispiel verwenden wir vier A4-Blätter im Querformat.',
    sections: [
      ['1. Papierformat und Anzahl der Blätter wählen', 'Wähle in den Papiereinstellungen das Format und die Ausrichtung des Papiers im Drucker. Zeilen geben an, wie viele Blätter untereinander liegen, Spalten, wie viele nebeneinanderliegen. Wähle wie im Beispiel A4, Querformat, 2 Zeilen und 2 Spalten für insgesamt vier Blätter.'],
      ['2. Datei hinzufügen und platzieren', 'Öffne ein Bild oder eine PDF-Datei über „Dateien öffnen“. Ziehe das Bild an die gewünschte Stelle. Mit den Griffen an den Ecken kannst du die Größe ändern. Damit das ganze Bild auf die gesamte Arbeitsfläche passt, wähle unter „Position und Größe“ die Option „An Papier anpassen“.'],
      ['3. Vorschau und Ränder prüfen', 'Öffne die „Vorschau“ und prüfe, wie das Bild auf die einzelnen Blätter verteilt wird. Gib oben, unten, links und rechts in Millimetern an, welchen Rand dein Drucker frei lässt. Passe die 5 mm aus dem Beispiel an deinen Drucker an.'],
      ['4. In Originalgröße drucken und zusammenkleben', 'Drucke direkt oder speichere zuerst eine PDF-Datei. Wähle im Druckdialog dasselbe Papierformat und dieselbe Ausrichtung wie im Editor. Stelle die Skalierung auf „Tatsächliche Größe“ oder 100 %. Lege die Ausdrucke von links oben zeilenweise aus. Schneide die weißen Ränder an den Übergängen bei Bedarf ab und klebe die Blätter von hinten mit Klebeband zusammen.'],
    ],
    images: {
      paper: 'Papiereinstellungen mit A4 im Querformat, 2 Zeilen und 2 Spalten.',
      dragging: 'Das Katzenbild wird verschoben, an einer Ecke verkleinert und am mittleren Griff der rechten Kante in die Breite gezogen.',
      draggingCaption: 'Ziehe das Bild in der Mitte, um es zu verschieben. Die Eckgriffe behalten das Seitenverhältnis bei. Mit den Griffen mittig am Rand änderst du die Größe nur in Zugrichtung. Dabei kann sich das Seitenverhältnis ändern.',
      placement: '„Position und Größe“ mit Eingabefeldern für Breite und Höhe sowie der Schaltfläche „An Papier anpassen“.',
      preview: 'Vorschau des Katzenbilds auf vier A4-Blättern im Querformat mit 5 mm Rand an allen Seiten.',
      pageOrder: 'Lege die Seiten 1 und 2 in die obere Reihe, die Seiten 3 und 4 darunter.',
      assembly: 'Neben einem Drucker richten zwei Hände das Blatt rechts unten am vierteiligen Katzenposter aus.',
    },
  },
  en: {
    title: 'How to print a poster across multiple sheets',
    intro: 'Print a large image or PDF on several sheets and join them to make a poster with an ordinary printer. This example uses four landscape A4 sheets, but you can also use Letter or another supported paper size.',
    sections: [
      ['1. Choose the paper size and number of sheets', 'In Paper settings, select the size and orientation of the paper in your printer. Rows are the number of sheets down, and columns are the number across. Choose A4, Landscape, 2 rows, and 2 columns to print on four sheets as shown.'],
      ['2. Add and position your file', 'Select Add files to open an image or PDF. Drag it into position and use the corner handles to resize it. To fit the whole image on the workspace, select Fit to paper under Position and size.'],
      ['3. Preview the pages and check the margins', 'Open Preview to see how the image is split across the sheets. Enter the top, bottom, left, and right margins in millimeters for the areas your printer cannot print on. Adjust the example value of 5 mm to suit your printer.'],
      ['4. Print at actual size and join the sheets', 'Print directly or save a PDF. In your print dialog, use the same paper size and orientation as in the editor and select Actual size or 100% scaling. Lay out the sheets from top left, one row at a time. Trim the white margins where the sheets meet as needed, then tape them together from the back.'],
    ],
    images: {
      paper: 'Paper settings with A4, Landscape, 2 rows, and 2 columns selected.',
      dragging: 'The cat photo is moved, resized from a corner, then widened using the handle halfway along its right edge.',
      draggingCaption: 'Drag inside the image to move it. Corners keep its proportions, while the handles halfway along the sides let you stretch or shrink it in the direction you drag.',
      placement: 'Position and size controls, including Width, Height, and Fit to paper.',
      preview: 'Preview showing a cat photo split across four landscape A4 sheets with 5 mm margins on every side.',
      pageOrder: 'Place pages 1 and 2 in the top row, and pages 3 and 4 in the bottom row.',
      assembly: 'Hands align the bottom-right sheet of a four-sheet cat poster next to a printer.',
    },
  },
  ja: {
    title: '複数の用紙でポスターを分割印刷する方法',
    intro: '大きな画像やPDFを複数の用紙に分けて印刷し、貼り合わせれば、一般的なプリンターでも大きなポスターを作れます。ここではA4の用紙を横向きで4枚使う例を紹介します。',
    sections: [
      ['1. 用紙サイズと枚数を決める', '「用紙設定」で、プリンターに入れた用紙のサイズと向きを選びます。「行」は縦に並べる枚数、「列」は横に並べる枚数です。例のようにA4・横向き・2行2列にすると、4枚に分けて印刷できます。'],
      ['2. ファイルを追加して配置する', '「追加」から画像やPDFを開きます。画像をドラッグして位置を決め、角のハンドルで大きさを調整します。画像全体を編集エリアに収めるには、「位置とサイズ」の「用紙に合わせる」を選びます。'],
      ['3. プレビューで余白を確認する', '「プレビュー」で、画像が各用紙にどう分かれるかを確認します。プリンターで印刷できない範囲を、上下左右の余白にmm単位で入力します。例の5 mmは、使うプリンターに合わせて調整してください。'],
      ['4. 実際のサイズで印刷して貼り合わせる', 'そのまま印刷するか、PDFとして保存します。印刷画面では編集画面と同じ用紙サイズと向きを選び、倍率は「実際のサイズ」または100%に設定します。左上から横に並べ、つなぎ目の白い余白を必要な分だけ切り、裏からテープで貼り合わせます。'],
    ],
    images: {
      paper: 'A4、横向き、2行2列に設定した用紙設定画面。',
      dragging: '猫の写真を動かし、角で縮小してから、右側中央のハンドルで横幅だけを広げる操作。',
      draggingCaption: '画像の中をドラッグすると移動できます。角をドラッグすると縦横比を保てます。四辺の中央にあるハンドルをドラッグすると、引いた方向だけ伸び縮みします。',
      placement: '幅、高さ、「用紙に合わせる」などが並ぶ「位置とサイズ」の画面。',
      preview: '猫の写真をA4横向き4枚に分けたプレビュー。上下左右の余白は5 mm。',
      pageOrder: '上の段に1・2ページ目、下の段に3・4ページ目を並べます。',
      assembly: 'プリンターのそばで、猫のポスターの右下に当たる4枚目を手で合わせる様子。',
    },
  },
  'zh-hans': {
    title: '如何将海报分成多张纸打印',
    intro: '用普通打印机把大图或 PDF 分到多张纸上打印，再拼成一张大海报。这里以四张横向 A4 纸为例。',
    sections: [
      ['1. 选择纸张尺寸和张数', '在“纸张设置”中选择打印机里纸张的尺寸和方向。行数决定竖着摆几张，列数决定横着摆几张。示例选择 A4、横向、2 行 2 列，一共打印四张。'],
      ['2. 添加文件并调整位置', '点击“添加文件”打开图片或 PDF。拖动图片调整位置，拖动角上的控制点调整大小。如果想让整张图片放进整个编辑区，在“位置和大小”中点击“适应纸张”。'],
      ['3. 在预览中检查边距', '打开“预览”，查看图片在每张纸上的分布。将打印机无法打印的范围填入上、下、左、右边距，单位为毫米。请根据打印机调整示例中的 5 mm。'],
      ['4. 按实际大小打印并拼接', '直接打印或保存为 PDF。在打印窗口中选择与编辑器相同的纸张尺寸和方向，并将缩放设为“实际大小”或 100%。从左上角开始按横向顺序摆放。根据需要剪掉拼接处的白边，再用胶带从背面粘好。'],
    ],
    images: {
      paper: '纸张设置中已选中 A4、横向，行数和列数均为 2。',
      dragging: '拖动猫的照片改变位置，用角上的控制点缩小，再通过右边中间的控制点单独拉宽。',
      draggingCaption: '拖动图片内部可以移动位置。拖动角上的控制点可保持宽高比，拖动边框中间的控制点只会沿拖动方向改变大小。',
      placement: '“位置和大小”区域中的宽度、高度和“适应纸张”等设置。',
      preview: '猫的照片被分到四张横向 A4 纸上，四边边距均为 5 mm 的预览。',
      pageOrder: '将第 1、2 页放在上排，第 3、4 页放在下排。',
      assembly: '打印机旁，双手正在对齐四张猫咪海报中右下角的一张。',
    },
  },
  es: {
    title: 'Cómo imprimir un póster en varias hojas',
    intro: 'Con una impresora común puedes dividir una imagen grande o un PDF en varias hojas y unirlas para hacer un póster. En este ejemplo usamos cuatro hojas A4 en horizontal.',
    sections: [
      ['1. Elige el tamaño y el número de hojas', 'En Ajustes de papel, selecciona el tamaño y la orientación del papel de tu impresora. Las filas indican cuántas hojas van de arriba abajo y las columnas, cuántas van de izquierda a derecha. Para obtener cuatro hojas como en el ejemplo, elige A4, Horizontal, 2 filas y 2 columnas.'],
      ['2. Añade el archivo y colócalo', 'Pulsa Añadir para abrir una imagen o un PDF. Arrástralo hasta la posición deseada y usa los tiradores de las esquinas para cambiar su tamaño. Si quieres que la imagen entera quepa en toda el área de edición, pulsa Ajustar al papel en Posición y tamaño.'],
      ['3. Revisa la vista previa y los márgenes', 'Abre Vista previa para ver cómo se divide la imagen entre las hojas. Introduce en milímetros los márgenes superior, inferior, izquierdo y derecho que tu impresora no puede cubrir. Ajusta los 5 mm del ejemplo según tu impresora.'],
      ['4. Imprime a tamaño real y une las hojas', 'Imprime directamente o guarda un PDF. En la ventana de impresión, selecciona el mismo tamaño de papel y la misma orientación que en el editor y elige Tamaño real o una escala del 100 %. Coloca las hojas por filas, empezando por la esquina superior izquierda. Recorta los bordes blancos de las uniones si hace falta y pega las hojas con cinta adhesiva por detrás.'],
    ],
    images: {
      paper: 'Ajustes de papel con A4 horizontal, 2 filas y 2 columnas.',
      dragging: 'La foto del gato se desplaza, se reduce desde una esquina y se ensancha con el tirador del centro del borde derecho.',
      draggingCaption: 'Arrastra desde dentro de la imagen para moverla. Las esquinas mantienen las proporciones. Los tiradores del centro de cada borde estiran o encogen la imagen en la dirección en que los arrastres.',
      placement: 'Panel Posición y tamaño con los campos de Anchura y Altura y el botón Ajustar al papel.',
      preview: 'Vista previa de la foto del gato dividida en cuatro hojas A4 horizontales con márgenes de 5 mm en los cuatro lados.',
      pageOrder: 'Coloca las páginas 1 y 2 arriba, y las páginas 3 y 4 abajo.',
      assembly: 'Junto a una impresora, unas manos alinean la hoja inferior derecha del póster del gato.',
    },
  },
  'pt-br': {
    title: 'Como imprimir um pôster em várias folhas',
    intro: 'Divida uma imagem grande ou um PDF em várias folhas e junte as partes para montar um pôster com uma impressora comum. O exemplo usa quatro folhas A4 na horizontal.',
    sections: [
      ['1. Escolha o tamanho e a quantidade de folhas', 'Em Configurações do papel, selecione o tamanho e a orientação do papel da impressora. As linhas indicam quantas folhas ficam na altura e as colunas, quantas ficam na largura. Para imprimir quatro folhas como no exemplo, escolha A4, Paisagem, 2 linhas e 2 colunas.'],
      ['2. Adicione e posicione o arquivo', 'Clique em Adicionar para abrir uma imagem ou um PDF. Arraste o arquivo até a posição desejada e use as alças dos cantos para ajustar o tamanho. Para encaixar a imagem inteira em toda a área de edição, clique em Ajustar ao papel na seção Posição e tamanho.'],
      ['3. Confira a prévia e as margens', 'Abra a Prévia para ver como a imagem fica dividida entre as folhas. Informe em milímetros as margens superior, inferior, esquerda e direita que a impressora não consegue cobrir. Ajuste os 5 mm do exemplo de acordo com a sua impressora.'],
      ['4. Imprima em tamanho real e junte as folhas', 'Imprima diretamente ou salve um PDF. Na janela de impressão, selecione o mesmo tamanho e a mesma orientação de papel do editor e escolha Tamanho real ou escala de 100%. Monte as folhas por fileiras, começando no canto superior esquerdo. Se precisar, apare as bordas brancas nos pontos de união e prenda as folhas com fita adesiva pelo verso.'],
    ],
    images: {
      paper: 'Configurações do papel com A4, Paisagem, 2 linhas e 2 colunas.',
      dragging: 'A foto do gato é movida, reduzida pelo canto e alargada pela alça no meio da borda direita.',
      draggingCaption: 'Arraste de dentro da imagem para movê-la. Os cantos mantêm as proporções. As alças no meio das bordas permitem esticar ou encolher a imagem na direção em que você arrastar.',
      placement: 'Painel Posição e tamanho com campos de largura e altura e o botão Ajustar ao papel.',
      preview: 'Prévia da foto do gato dividida em quatro folhas A4 na horizontal, com margens de 5 mm em todos os lados.',
      pageOrder: 'Coloque as páginas 1 e 2 em cima e as páginas 3 e 4 embaixo.',
      assembly: 'Ao lado de uma impressora, mãos alinham a folha inferior direita do pôster do gato.',
    },
  },
};

export const printGuides = {
  ko: koreanPrintGuide.guide,
  ...Object.fromEntries(Object.entries({ ...translations, ...expansionGuides }).map(([locale, copy]) =>
    [locale, translatedGuide(locale, copy)])),
};
