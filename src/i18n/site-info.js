import { locales } from './locales.js';
import { message } from './messages.js';
import { printGuides } from './print-guides.js';
import { expansionNotices, expansionPrivacy } from './expansion-content.js';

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
    ...expansionPrivacy,
    ko: {
      title: '개인정보처리방침',
      intro: 'Split2Print에서 파일, 편집 설정, 접속 정보와 문의 내용을 어떻게 처리하는지 안내합니다.',
      sections: [
        ['파일과 출력물', '편집기에 추가한 이미지와 PDF는 브라우저에서 처리합니다. Split2Print 서버로 파일을 업로드하지 않습니다. 저장한 PDF와 인쇄 작업은 브라우저와 기기의 다운로드 및 인쇄 기능을 사용합니다.'],
        ['브라우저에 저장하는 설정', '용지 크기와 방향, 여백, 행·열, 배율, 선택 언어는 다음 방문에 복원할 수 있도록 해당 브라우저의 로컬 저장소에 보관합니다. 이 설정은 서버로 전송하지 않습니다. 브라우저에서 split2print.com의 사이트 데이터를 삭제하면 저장한 설정을 지울 수 있습니다.'],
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
        ['Settings saved in your browser', 'Your browser’s local storage keeps your paper size and orientation, margins, rows and columns, zoom, and selected language for future visits. These settings are not sent to the server. You can remove them by clearing site data for split2print.com in your browser.'],
        ['Connection information and paper recommendations', 'Cloudflare processes connection information, including your IP address, to deliver the site. The paper recommendation uses the country code Cloudflare estimates from your IP address to choose the initial paper size and order the available sizes. The editor receives only the recommended sizes.'],
        ['Advertising and policy changes', 'The editor currently has no ads. If advertising changes how we handle information, we will describe those changes on this page.'],
        ['Email inquiries and your choices', 'If you email us, we use your address, message, and any attachments to reply and follow up. We keep them for as long as needed to handle your inquiry or for a retention period required by law. Use the address below for privacy questions or to request access to, correction of, or deletion of your inquiry details.'],
      ],
    },
    ja: {
      title: 'プライバシーポリシー',
      intro: 'Split2Printでのファイル、編集設定、接続情報、お問い合わせ内容の取り扱いについて説明します。',
      sections: [
        ['ファイルと出力', '編集画面に追加した画像やPDFはブラウザー内で処理します。これらのファイルがSplit2Printのサーバーにアップロードされることはありません。PDFの保存や印刷には、ブラウザーと端末のダウンロード機能や印刷機能を使います。'],
        ['ブラウザーに保存する設定', '次回利用時に設定を復元できるよう、用紙サイズと向き、余白、行数と列数、表示倍率、選んだ言語をブラウザーのローカルストレージに保存します。これらの設定はサーバーに送信されません。保存された設定は、ブラウザーでsplit2print.comのサイトデータを削除すると消去できます。'],
        ['接続情報とおすすめの用紙サイズ', 'Cloudflareはサイトを提供するために、IPアドレスなどの接続情報を処理します。CloudflareがIPアドレスから推定した国コードをもとに、初期の用紙サイズと選択肢の表示順を決めます。編集画面には、おすすめの用紙サイズだけが渡されます。'],
        ['広告とポリシーの変更', '現在、編集画面に広告は表示されません。広告の導入によって個人情報の取り扱いが変わる場合は、このページでお知らせします。'],
        ['メールでのお問い合わせと権利の行使', 'メールでお問い合わせいただいた場合は、送信元のアドレス、メッセージ、添付ファイルを、回答とその後の対応に使用します。お問い合わせへの対応に必要な期間、または法令で保管が義務付けられている期間、これらの情報を保管します。お問い合わせ情報の開示、訂正、削除のご希望や、個人情報に関するご質問は、下記のメールアドレスまでご連絡ください。'],
      ],
    },
    'zh-hans': {
      title: '隐私政策',
      intro: '本政策说明 Split2Print 如何处理您的文件、编辑设置、连接信息和咨询内容。',
      sections: [
        ['文件和输出', '您添加到编辑器的图片和 PDF 在浏览器中处理，文件不会上传到 Split2Print 的服务器。保存 PDF 和打印时，使用的是浏览器和设备的下载与打印功能。'],
        ['保存在浏览器中的设置', '纸张尺寸和方向、边距、行数和列数、缩放比例及所选语言保存在浏览器的本地存储中，以便下次访问时恢复。这些设置不会发送到服务器。清除浏览器中 split2print.com 的站点数据即可删除已保存的设置。'],
        ['连接信息和纸张推荐', 'Cloudflare 为提供网站服务会处理 IP 地址等连接信息。纸张推荐功能根据 Cloudflare 从 IP 地址推断的国家代码，选择默认纸张尺寸并排列可选尺寸。编辑器只会收到推荐的纸张尺寸。'],
        ['广告与政策变更', '编辑器目前不显示广告。如果引入广告后个人信息的处理方式发生变化，我们会在本页说明。'],
        ['电子邮件咨询和权利行使', '如果您通过电子邮件联系我们，我们会使用您的发件地址、邮件内容和附件来回复并跟进。我们会在处理咨询所需的期间内保存这些信息，或按照法律要求的期限保存。如需查阅、更正或删除与咨询有关的信息，或有其他个人信息相关问题，请通过下方电子邮件地址联系我们。'],
      ],
    },
    es: {
      title: 'Política de privacidad',
      intro: 'Esta política explica cómo Split2Print trata tus archivos, la configuración del editor, los datos de conexión y las consultas que nos envías.',
      sections: [
        ['Archivos y resultados', 'Las imágenes y los PDF que añades al editor se procesan en tu navegador. Split2Print no sube estos archivos a sus servidores. Para guardar un PDF o imprimir, se usan las funciones de descarga e impresión de tu navegador y dispositivo.'],
        ['Configuración guardada en el navegador', 'El tamaño y la orientación del papel, los márgenes, el número de filas y columnas, el nivel de zoom y el idioma elegido se guardan en el almacenamiento local del navegador para recuperarlos en tu próxima visita. Estos ajustes no se envían al servidor. Puedes borrarlos eliminando los datos de split2print.com en tu navegador.'],
        ['Datos de conexión y recomendaciones de papel', 'Cloudflare trata datos de conexión, como la dirección IP, para ofrecer el sitio. La función de recomendación de papel usa el código de país que Cloudflare estima a partir de tu IP para elegir el tamaño de papel inicial y el orden de la lista. El editor solo recibe los tamaños recomendados.'],
        ['Publicidad y cambios en la política', 'Actualmente, el editor no muestra anuncios. Si la incorporación de publicidad cambia cómo tratamos los datos personales, explicaremos los cambios en esta página.'],
        ['Consultas por correo electrónico y ejercicio de derechos', 'Si nos escribes por correo electrónico, usamos tu dirección, tu mensaje y tus archivos adjuntos para responder y dar seguimiento a tu consulta. Conservamos esta información durante el tiempo necesario para atenderla o durante el plazo que exija la ley. Usa la dirección que aparece abajo si tienes preguntas sobre privacidad o quieres solicitar el acceso, la rectificación o la eliminación de los datos de tu consulta.'],
      ],
    },
    'pt-br': {
      title: 'Política de privacidade',
      intro: 'Esta política explica como o Split2Print trata seus arquivos, as configurações do editor, os dados de conexão e as mensagens de contato.',
      sections: [
        ['Arquivos e resultados', 'As imagens e os PDFs que você adiciona ao editor são processados no seu navegador. O Split2Print não envia esses arquivos para seus servidores. Para salvar um PDF ou imprimir, o editor usa os recursos de download e impressão do navegador e do dispositivo.'],
        ['Configurações salvas no navegador', 'O tamanho e a orientação do papel, as margens, o número de linhas e colunas, o nível de zoom e o idioma selecionado ficam no armazenamento local do navegador para serem recuperados na próxima visita. Essas configurações não são enviadas ao servidor. Para apagá-las, limpe os dados do site split2print.com no navegador.'],
        ['Dados de conexão e recomendações de papel', 'A Cloudflare trata dados de conexão, como o endereço IP, para disponibilizar o site. O código de país estimado pela Cloudflare a partir do IP é usado para escolher o tamanho de papel inicial e a ordem das opções. O editor recebe apenas os tamanhos recomendados.'],
        ['Publicidade e alterações na política', 'Atualmente, o editor não exibe anúncios. Se a inclusão de publicidade alterar a forma como tratamos dados pessoais, explicaremos as mudanças nesta página.'],
        ['Contato por e-mail e exercício de direitos', 'Se você entrar em contato por e-mail, usaremos seu endereço, sua mensagem e os anexos para responder e acompanhar a solicitação. Mantemos essas informações pelo tempo necessário para atender à solicitação ou pelo prazo exigido por lei. Use o endereço abaixo para tirar dúvidas sobre privacidade ou solicitar acesso, correção ou exclusão dos dados da sua solicitação.'],
      ],
    },
    de: {
      title: 'Datenschutzerklärung',
      intro: 'Hier erfährst du, wie Split2Print mit deinen Dateien, Editor-Einstellungen, Verbindungsdaten und Anfragen umgeht.',
      sections: [
        ['Dateien und Ausgabe', 'Bilder und PDF-Dateien, die du hinzufügst, werden in deinem Browser verarbeitet. Split2Print lädt diese Dateien nicht auf seine Server hoch. Zum Speichern von PDFs und zum Drucken werden die Download- und Druckfunktionen deines Browsers und Geräts verwendet.'],
        ['Im Browser gespeicherte Einstellungen', 'Papierformat und Ausrichtung, Druckränder, Zeilen und Spalten, Zoom und Sprache bleiben im lokalen Speicher deines Browsers. So stehen sie beim nächsten Besuch wieder zur Verfügung. Die Einstellungen werden nicht an den Server übermittelt. Du kannst sie löschen, indem du die Website-Daten für split2print.com in deinem Browser entfernst.'],
        ['Verbindungsdaten und Papierempfehlungen', 'Cloudflare verarbeitet Verbindungsdaten wie die IP-Adresse, um die Website bereitzustellen. Anhand des Ländercodes, den Cloudflare aus deiner IP-Adresse ableitet, werden das anfängliche Papierformat und die Reihenfolge der verfügbaren Formate festgelegt. Der Editor erhält nur die empfohlenen Papierformate.'],
        ['Werbung und Änderungen an der Datenschutzerklärung', 'Im Editor wird derzeit keine Werbung angezeigt. Wenn sich die Verarbeitung personenbezogener Daten durch die Einführung von Werbung ändert, informieren wir dich auf dieser Seite darüber.'],
        ['Anfragen per E-Mail und deine Rechte', 'Wenn du uns per E-Mail kontaktierst, verwenden wir deine Absenderadresse, deine Nachricht und deine Anhänge, um dir zu antworten und deine Anfrage weiter zu bearbeiten. Wir bewahren diese Daten so lange auf, wie es für die Bearbeitung nötig oder gesetzlich vorgeschrieben ist. Über die unten angegebene E-Mail-Adresse kannst du Fragen zum Datenschutz stellen oder Auskunft, Berichtigung oder Löschung der Daten zu deiner Anfrage verlangen.'],
      ],
    },
  },
  notices: {
    ...expansionNotices,
    de: { title: 'Neuigkeiten', intro: 'Funktionen und Änderungen in Split2Print.', sections: [
      ['Papierformate und gespeicherte Einstellungen', 'In den Papiereinstellungen stehen A4, A3, A5, ISO B4 und B5, Letter und Legal zur Auswahl. Papierformat, Druckränder, Sprache und weitere Einstellungen werden beim nächsten Besuch im selben Browser wiederhergestellt.'],
    ] },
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
  guide: printGuides,
};
