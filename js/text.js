/* Every word the game shows, in six languages. English is the key, so game.js stays readable: t('Send {n} more', { n: 2 }).
 * A bar splits the form for one from the form for many: '{n} star|{n} stars'. Languages without that have a single form. */
(function (root) {
  'use strict';
  const LANGS = [['en', 'English'], ['hi', 'हिन्दी'], ['es', 'Español'], ['pt', 'Português'], ['ja', '日本語'], ['zh-Hant', '繁體中文']];
  /* Order in each list: Hindi, Spanish, Brazilian Portuguese, Japanese, Traditional Chinese. */
  const WORDS = {
    /* buttons and bars */
    'Daily': ['आज की', 'Diario', 'Diário', '今日', '每日'],
    'Music': ['संगीत', 'Música', 'Música', '音楽', '音樂'],
    'On': ['चालू', 'Activada', 'Ligada', 'オン', '開'],
    'Off': ['बंद', 'Desactivada', 'Desligada', 'オフ', '關'],
    'Restart': ['फिर से', 'Reiniciar', 'Reiniciar', 'やり直す', '重來'],
    'Hint': ['संकेत', 'Pista', 'Dica', 'ヒント', '提示'],
    'Sound': ['आवाज़', 'Sonido', 'Som', 'サウンド', '聲音'],
    'Puzzle board. Tap an arrow to send it off.': ['पहेली का बोर्ड। तीर को भेजने के लिए उस पर टैप करें।', 'Tablero. Toca una flecha para lanzarla.', 'Tabuleiro. Toque em uma seta para lançá-la.', 'パズルのボード。矢印をタップすると飛び出します。', '謎題盤面。點一下箭頭就能送走它。'],
    'Result to copy': ['कॉपी करने के लिए नतीजा', 'Resultado para copiar', 'Resultado para copiar', 'コピーする結果', '可複製的成績'],
    '{n} try left|{n} tries left': ['{n} मौके बाकी', 'Queda {n} intento|Quedan {n} intentos', 'Resta {n} tentativa|Restam {n} tentativas', '残りチャンス{n}回', '剩下 {n} 次機會'],
    '{n} arrow left|{n} arrows left': ['{n} तीर बाकी', 'Queda {n} flecha|Quedan {n} flechas', 'Resta {n} seta|Restam {n} setas', '残り{n}本', '還剩 {n} 個箭頭'],
    'Level {n}': ['लेवल {n}', 'Nivel {n}', 'Nível {n}', 'レベル{n}', '第 {n} 關'],
    'Daily parade': ['आज की परेड', 'Desfile diario', 'Desfile do dia', '今日のパレード', '每日遊行'],
    'Marathon': ['मैराथन', 'Maratón', 'Maratona', 'マラソン', '馬拉松'],
    'Marathon {n}': ['मैराथन {n}', 'Maratón {n}', 'Maratona {n}', 'マラソン{n}', '馬拉松 {n}'],
    'Chain {n}': ['चेन {n}', 'Cadena {n}', 'Sequência {n}', 'チェーン{n}', '連鎖 {n}'],
    'Chain ×{n}': ['चेन ×{n}', 'Cadena ×{n}', 'Sequência ×{n}', 'チェーン×{n}', '連鎖 ×{n}'],
    'Chain {n} / {goal}': ['चेन {n} / {goal}', 'Cadena {n} / {goal}', 'Sequência {n} / {goal}', 'チェーン {n} / {goal}', '連鎖 {n} / {goal}'],
    'Gold trumpet!': ['सोने की तुरही!', '¡Trompeta de oro!', 'Trompete de ouro!', '金のトランペット!', '金小號！'],
    'Gold trumpet': ['सोने की तुरही', 'Trompeta de oro', 'Trompete de ouro', '金のトランペット', '金小號'],

    /* tips */
    'Tap an arrow. It leaves the way it points.': ['किसी तीर पर टैप करें। वह जिधर इशारा करता है, उधर निकल जाता है।', 'Toca una flecha. Sale hacia donde apunta.', 'Toque em uma seta. Ela sai para onde aponta.', '矢印をタップ。向いている方へ飛び出します。', '點一下箭頭，它會朝所指的方向離開。'],
    'Something in the way? Send that arrow off first.': ['रास्ते में कुछ है? पहले उस तीर को भेजें।', '¿Algo estorba? Lanza primero esa flecha.', 'Tem algo no caminho? Lance essa seta primeiro.', 'じゃまな矢印がある?先にそれを飛ばそう。', '被擋住了？先送走擋路的箭頭。'],
    'Now send the arrow you just freed. That builds a chain.': ['अब वह तीर भेजें जिसका रास्ता अभी खुला है। इससे चेन बनती है।', 'Ahora lanza la flecha que acabas de liberar. Así haces una cadena.', 'Agora lance a seta que você acabou de liberar. Isso cria uma sequência.', '道が開いたばかりの矢印を飛ばそう。チェーンがつながります。', '接著送走剛剛解開的箭頭，就能形成連鎖。'],
    'Reach the chain goal to win a gold trumpet.': ['चेन का लक्ष्य पूरा करें और सोने की तुरही जीतें।', 'Alcanza la meta de cadena y gana una trompeta de oro.', 'Alcance a meta de sequência e ganhe um trompete de ouro.', 'チェーンの目標に届くと金のトランペットがもらえます。', '達成連鎖目標，就能贏得金小號。'],
    'Two arrows with the same sign leave together. Both need a clear way out.': ['एक जैसे निशान वाले दो तीर साथ निकलते हैं। दोनों का रास्ता खुला होना चाहिए।', 'Dos flechas con el mismo símbolo salen juntas. Ambas necesitan el camino libre.', 'Duas setas com o mesmo símbolo saem juntas. As duas precisam do caminho livre.', '同じマークの矢印は2本いっしょに飛びます。両方の道を空けよう。', '記號相同的兩個箭頭會一起離開，兩邊都要暢通。'],
    'Grey arrows wait. Their number drops as others leave.': ['ग्रे तीर इंतज़ार करते हैं। बाकी तीर निकलने पर उनका नंबर घटता है।', 'Las flechas grises esperan. Su número baja cuando salen otras.', 'As setas cinza esperam. O número cai quando outras saem.', '灰色の矢印は待機中。ほかの矢印が飛ぶと数字が減ります。', '灰色箭頭要等待，其他箭頭離開時數字會減少。'],
    'Arrows bounce off a rail. Follow the way round the corner.': ['तीर पटरी से टकराकर मुड़ जाते हैं। मोड़ के आगे का रास्ता देखें।', 'Las flechas rebotan en los rieles. Sigue el camino tras la curva.', 'As setas desviam nos trilhos. Siga o caminho depois da curva.', '矢印はレールに当たると曲がります。曲がった先の道も見よう。', '箭頭碰到斜軌會轉彎，看清楚轉彎後的路。'],
    'An arrow with two heads can leave either way.': ['दो सिरों वाला तीर किसी भी तरफ़ निकल सकता है।', 'Una flecha con dos puntas puede salir por cualquiera de los lados.', 'Uma seta com duas pontas pode sair por qualquer lado.', '両向きの矢印は、どちらへも飛べます。', '雙頭箭頭可以往任一邊離開。'],
    'A gate opens when its number runs out. Every arrow you send counts.': ['नंबर खत्म होते ही गेट खुल जाता है। हर भेजा गया तीर गिना जाता है।', 'La puerta se abre cuando su número llega a cero. Cada flecha cuenta.', 'O portão abre quando o número chega a zero. Cada seta conta.', '数字が0になるとゲートが開きます。飛ばした矢印の分だけ減ります。', '數字歸零時閘門就會打開，每送走一個箭頭都算。'],
    'The gold arrow is never blocked. It clears everything in its way.': ['सुनहरे तीर को कुछ नहीं रोकता। वह अपने रास्ते का सब कुछ साफ़ कर देता है।', 'Nada detiene a la flecha dorada. Despeja todo a su paso.', 'Nada bloqueia a seta dourada. Ela limpa tudo no caminho.', '金の矢印は止まりません。通り道をすべて片づけます。', '金色箭頭不會被擋住，會清掉沿路的一切。'],
    'The gold arrow never breaks a chain. Save it for when you need it.': ['सुनहरे तीर से चेन कभी नहीं टूटती। ज़रूरत के समय के लिए बचाकर रखें।', 'La flecha dorada nunca rompe la cadena. Guárdala para cuando la necesites.', 'A seta dourada nunca quebra a sequência. Guarde-a para quando precisar.', '金の矢印ではチェーンが切れません。いざという時に使おう。', '金色箭頭不會中斷連鎖，留到需要時再用。'],
    'Grand finale of {place}!': ['ग्रैंड फिनाले: {place}!', '¡Gran final: {place}!', 'Grande final: {place}!', 'グランドフィナーレ:{place}', '壓軸大關：{place}！'],
    'Hard level. No rush.': ['मुश्किल लेवल। आराम से खेलें।', 'Nivel difícil. Sin prisa.', 'Nível difícil. Sem pressa.', 'むずかしいレベル。あわてずに。', '困難關卡，慢慢來。'],
    'Three tries for the whole run. How many boards can you clear?': ['पूरी दौड़ के लिए तीन मौके। आप कितने बोर्ड पार कर सकते हैं?', 'Tres intentos para toda la carrera. ¿Cuántos tableros puedes superar?', 'Três tentativas para a corrida toda. Quantos tabuleiros você consegue limpar?', 'チャンスは全部で3回。いくつクリアできる?', '全程只有三次機會，你能過幾個盤面？'],
    'Everyone gets this parade today. Long chains score more.': ['आज सबको यही परेड मिली है। लंबी चेन से ज़्यादा अंक मिलते हैं।', 'Hoy todos juegan este desfile. Las cadenas largas dan más puntos.', 'Hoje todos jogam este desfile. Sequências longas valem mais pontos.', '今日はみんな同じパレード。長いチェーンほど高得点。', '今天大家玩的都是同一場遊行，連鎖越長分數越高。'],
    'This gate opens after {n} more.': ['यह गेट {n} और तीर भेजने पर खुलेगा।', 'Esta puerta se abre tras {n} más.', 'Este portão abre depois de mais {n}.', 'このゲートはあと{n}本で開きます。', '再送走 {n} 個，這道閘門就會打開。'],
    'Still waiting. Send {n} more first.': ['अभी इंतज़ार है। पहले {n} और भेजें।', 'Aún espera. Lanza {n} más primero.', 'Ainda espera. Lance mais {n} primeiro.', 'まだ待機中。先にあと{n}本飛ばそう。', '還在等待，先再送走 {n} 個。'],

    /* what comes next */
    'Coming up: arrows that leave in pairs': ['आगे: जोड़ी में निकलने वाले तीर', 'Próximamente: flechas que salen en pareja', 'A seguir: setas que saem em pares', '次は:ペアで飛ぶ矢印', '即將登場：成對離開的箭頭'],
    'Coming up: arrows that wait their turn': ['आगे: अपनी बारी का इंतज़ार करने वाले तीर', 'Próximamente: flechas que esperan su turno', 'A seguir: setas que esperam a vez', '次は:順番を待つ矢印', '即將登場：排隊等待的箭頭'],
    'Coming up: rails that turn arrows': ['आगे: तीरों को मोड़ने वाली पटरियाँ', 'Próximamente: rieles que desvían flechas', 'A seguir: trilhos que desviam setas', '次は:矢印を曲げるレール', '即將登場：讓箭頭轉彎的斜軌'],
    'Coming up: arrows with two heads': ['आगे: दो सिरों वाले तीर', 'Próximamente: flechas con dos puntas', 'A seguir: setas com duas pontas', '次は:両向きの矢印', '即將登場：雙頭箭頭'],
    'Coming up: gates that open later': ['आगे: बाद में खुलने वाले गेट', 'Próximamente: puertas que se abren después', 'A seguir: portões que abrem depois', '次は:あとで開くゲート', '即將登場：稍後才開的閘門'],
    'Coming up: the gold arrow': ['आगे: सुनहरा तीर', 'Próximamente: la flecha dorada', 'A seguir: a seta dourada', '次は:金の矢印', '即將登場：金色箭頭'],

    /* cards */
    '{n} star|{n} stars': ['{n} सितारे', '{n} estrella|{n} estrellas', '{n} estrela|{n} estrelas', 'スター{n}個', '{n} 顆星'],
    '{n} gold trumpet|{n} gold trumpets': ['सोने की तुरही: {n}', '{n} trompeta de oro|{n} trompetas de oro', '{n} trompete de ouro|{n} trompetes de ouro', '金のトランペット{n}個', '{n} 支金小號'],
    '{n} of 30 stars': ['30 में से {n} सितारे', '{n} de 30 estrellas', '{n} de 30 estrelas', 'スター {n}/30', '{n}/30 顆星'],
    'New colours: {name}': ['नए रंग: {name}', 'Nuevos colores: {name}', 'Novas cores: {name}', '新しい色:{name}', '新配色：{name}'],
    'Longest chain {n}': ['सबसे लंबी चेन {n}', 'Cadena más larga: {n}', 'Maior sequência: {n}', '最長チェーン{n}', '最長連鎖 {n}'],
    'Longest chain {n}. Gold trumpet won!': ['सबसे लंबी चेन {n}। सोने की तुरही जीती!', 'Cadena más larga: {n}. ¡Trompeta de oro ganada!', 'Maior sequência: {n}. Trompete de ouro ganho!', '最長チェーン{n}。金のトランペット獲得!', '最長連鎖 {n}，贏得金小號！'],
    'Longest chain {n}. Reach {goal} for the gold trumpet.': ['सबसे लंबी चेन {n}। सोने की तुरही के लिए {goal} तक पहुँचें।', 'Cadena más larga: {n}. Llega a {goal} para la trompeta de oro.', 'Maior sequência: {n}. Chegue a {goal} para o trompete de ouro.', '最長チェーン{n}。{goal}で金のトランペット。', '最長連鎖 {n}，達到 {goal} 可得金小號。'],
    'Unlocked: a new daily parade every day': ['खुल गई: हर दिन एक नई परेड', 'Desbloqueado: un desfile nuevo cada día', 'Desbloqueado: um desfile novo a cada dia', '解放:毎日新しいパレード', '已解鎖：每天一場新遊行'],
    'Unlocked: Marathon, in the Levels menu': ['खुल गई: मैराथन, लेवल मेनू में', 'Desbloqueado: Maratón, en el menú Niveles', 'Desbloqueado: Maratona, no menu Níveis', '解放:マラソン(レベル一覧から)', '已解鎖：馬拉松（在關卡選單）'],
    'Next stop: {place}': ['अगला पड़ाव: {place}', 'Próxima parada: {place}', 'Próxima parada: {place}', '次の場所:{place}', '下一站：{place}'],
    'From here on, new boards without end.': ['अब से नए बोर्ड कभी खत्म नहीं होंगे।', 'Desde aquí, tableros nuevos sin fin.', 'Daqui em diante, tabuleiros novos sem fim.', 'ここからは新しいボードが無限に続きます。', '從這裡開始，新盤面無窮無盡。'],
    'You finished the tour!': ['आपने पूरा सफ़र तय कर लिया!', '¡Terminaste la gira!', 'Você completou a turnê!', 'ツアー完走!', '你完成了整趟巡演！'],
    '{place} cleared!': ['{place} पूरा!', '¡{place}: superado!', '{place}: concluído!', '{place} クリア!', '{place} 過關！'],
    'Hard level clear!': ['मुश्किल लेवल पार!', '¡Nivel difícil superado!', 'Nível difícil concluído!', 'むずかしいレベル、クリア!', '困難關卡過關！'],
    'Next level': ['अगला लेवल', 'Siguiente nivel', 'Próximo nível', '次のレベル', '下一關'],
    'Play again': ['फिर खेलें', 'Jugar otra vez', 'Jogar de novo', 'もう一度', '再玩一次'],
    'Daily parade done!': ['आज की परेड पूरी!', '¡Desfile completado!', 'Desfile concluído!', '今日のパレード完了!', '今日遊行完成！'],
    'Clear again!': ['फिर से पार!', '¡Superado otra vez!', 'Concluído de novo!', 'またクリア!', '再次過關！'],
    '{n} points, longest chain {chain}': ['{n} अंक, सबसे लंबी चेन {chain}', '{n} puntos, cadena más larga {chain}', '{n} pontos, maior sequência {chain}', '{n}点、最長チェーン{chain}', '{n} 分，最長連鎖 {chain}'],
    'Today’s best {n}, day streak {streak}': ['आज का सर्वश्रेष्ठ {n}, लगातार दिन {streak}', 'Mejor de hoy: {n}, días seguidos: {streak}', 'Melhor de hoje: {n}, dias seguidos: {streak}', '今日のベスト{n}、連続{streak}日', '今日最佳 {n}，連續 {streak} 天'],
    'Share my score': ['मेरा स्कोर शेयर करें', 'Compartir mi puntuación', 'Compartilhar minha pontuação', 'スコアをシェア', '分享我的分數'],
    'Back to levels': ['लेवल पर वापस', 'Volver a los niveles', 'Voltar aos níveis', 'レベルに戻る', '回到關卡'],
    'Copied': ['कॉपी हो गया', 'Copiado', 'Copiado', 'コピーしました', '已複製'],
    '{n} points, chain ×{chain}': ['{n} अंक, चेन ×{chain}', '{n} puntos, cadena ×{chain}', '{n} pontos, sequência ×{chain}', '{n}点、チェーン×{chain}', '{n} 分，連鎖 ×{chain}'],
    'Can you beat it?': ['क्या आप इससे आगे निकल सकते हैं?', '¿Puedes superarlo?', 'Consegue superar?', 'これを超えられる?', '你能超越嗎？'],

    /* arriving through a friend's link */
    'Can you beat {n} points?': ['क्या आप {n} अंक से आगे निकल सकते हैं?', '¿Puedes superar {n} puntos?', 'Consegue superar {n} pontos?', '{n}点を超えられる?', '你能超過 {n} 分嗎？'],
    'A friend scored that in today’s parade. You get exactly the same arrows.': ['आपके दोस्त ने आज की परेड में इतने अंक बनाए। आपको बिल्कुल वही तीर मिलेंगे।', 'Es la puntuación de tu amistad en el desfile de hoy. Tendrás las mismas flechas.', 'Foi o que alguém marcou no desfile de hoje. Você joga com as mesmas setas.', '友だちの今日のパレードのスコアです。矢印はまったく同じです。', '這是朋友今天遊行的分數，你會拿到一模一樣的箭頭。'],
    'That parade is over, but today’s is waiting for you.': ['वह परेड खत्म हो चुकी है, लेकिन आज की परेड आपका इंतज़ार कर रही है।', 'Ese desfile ya terminó, pero el de hoy te espera.', 'Aquele desfile já acabou, mas o de hoje espera por você.', 'そのパレードは終わりましたが、今日のパレードが待っています。', '那場遊行已經結束，不過今天的正等著你。'],
    'Play the parade': ['परेड खेलें', 'Jugar el desfile', 'Jogar o desfile', 'パレードに挑戦', '開始遊行'],
    'Learn with easy levels first': ['पहले आसान लेवल से सीखें', 'Aprender antes con niveles fáciles', 'Aprender antes com níveis fáceis', '先にやさしいレベルで練習', '先從簡單關卡學起'],
    'You beat your friend!': ['आप अपने दोस्त से आगे निकल गए!', '¡Superaste ese reto!', 'Você venceu o desafio!', '友だちに勝った!', '你贏過朋友了！'],
    'Your friend is still ahead: {n}': ['आपका दोस्त अभी आगे है: {n}', 'Puntuación a superar: {n}', 'Pontuação a superar: {n}', '友だちのスコア:{n}', '朋友仍領先：{n}'],

    /* marathon and losing */
    '{n} board|{n} boards': ['{n} बोर्ड', '{n} tablero|{n} tableros', '{n} tabuleiro|{n} tabuleiros', '{n}ボード', '{n} 個盤面'],
    '{n} boards and a try back!': ['{n} बोर्ड और एक मौका वापस!', '¡{n} tableros y recuperas un intento!', '{n} tabuleiros e uma tentativa de volta!', '{n}ボード、チャンス1回復!', '{n} 個盤面，恢復一次機會！'],
    '{n} boards and counting!': ['{n} बोर्ड और सफ़र जारी!', '¡{n} tableros y sumando!', '{n} tabuleiros e contando!', '{n}ボード突破!', '{n} 個盤面，繼續前進！'],
    'Your best run yet!': ['अब तक की आपकी सबसे अच्छी दौड़!', '¡Tu mejor carrera!', 'Sua melhor corrida!', '自己ベスト更新!', '刷新個人紀錄！'],
    'End of the run': ['दौड़ खत्म', 'Fin de la carrera', 'Fim da corrida', 'マラソン終了', '本次馬拉松結束'],
    'Boards cleared: {n}': ['पार किए बोर्ड: {n}', 'Tableros superados: {n}', 'Tabuleiros concluídos: {n}', 'クリアしたボード:{n}', '通過盤面：{n}'],
    'Your best: {n}': ['आपका सर्वश्रेष्ठ: {n}', 'Tu récord: {n}', 'Seu recorde: {n}', '自己ベスト:{n}', '個人最佳：{n}'],
    'Run again': ['फिर दौड़ें', 'Correr otra vez', 'Correr de novo', 'もう一度走る', '再跑一次'],
    'Out of tries': ['मौके खत्म', 'Sin intentos', 'Sem tentativas', 'チャンスがなくなりました', '機會用完了'],
    '{n} arrow left. Carry on from here for one star, or start fresh for three.|{n} arrows left. Carry on from here for one star, or start fresh for three.': ['{n} तीर बाकी। यहीं से जारी रखें तो एक सितारा, नए सिरे से खेलें तो तीन तक।', 'Queda {n} flecha. Sigue desde aquí por una estrella o empieza de nuevo por tres.|Quedan {n} flechas. Sigue desde aquí por una estrella o empieza de nuevo por tres.', 'Resta {n} seta. Continue daqui por uma estrela ou recomece por três.|Restam {n} setas. Continue daqui por uma estrela ou recomece por três.', '残り{n}本。このまま続けるとスター1個、最初からなら3個をねらえます。', '還剩 {n} 個箭頭。從這裡繼續可得一顆星，重新開始可挑戰三顆。'],
    'Keep going': ['जारी रखें', 'Seguir', 'Continuar', '続ける', '繼續'],
    'Start again': ['नए सिरे से', 'Empezar de nuevo', 'Recomeçar', '最初から', '重新開始'],

    /* ads, where a site has them */
    'Watch ad': ['विज्ञापन देखें', 'Ver anuncio', 'Ver anúncio', '広告を見る', '觀看廣告'],
    'No thanks': ['नहीं, धन्यवाद', 'No, gracias', 'Não, obrigado', 'いいえ', '不用了'],
    'Need another hint?': ['एक और संकेत चाहिए?', '¿Necesitas otra pista?', 'Precisa de outra dica?', 'ヒントがもっと必要?', '需要更多提示嗎？'],
    'Watch a short ad to get 1 more hint, or keep playing without it.': ['1 और संकेत के लिए छोटा विज्ञापन देखें, या बिना संकेत खेलते रहें।', 'Mira un anuncio corto para obtener 1 pista más, o sigue sin ella.', 'Veja um anúncio curto para ganhar mais 1 dica ou continue sem ela.', '短い広告を見るとヒントが1回増えます。見ずに続けてもOKです。', '觀看短廣告可多得 1 次提示，也可以直接繼續玩。'],
    'No extra hint this time': ['इस बार संकेत नहीं मिला', 'Esta vez no hay pista extra', 'Sem dica extra desta vez', '今回はヒントを追加できません', '這次沒有額外提示'],
    'The ad was not available or was closed early.': ['विज्ञापन उपलब्ध नहीं था या पहले बंद हो गया।', 'El anuncio no estaba disponible o se cerró antes de tiempo.', 'O anúncio não estava disponível ou foi fechado antes do fim.', '広告が利用できなかったか、途中で閉じられました。', '廣告無法播放，或提早關閉了。'],
    'Watch a short ad to get 1 more try, once in a run, or end the run here.': ['1 और मौके के लिए छोटा विज्ञापन देखें (एक दौड़ में एक बार), या दौड़ यहीं खत्म करें।', 'Mira un anuncio corto para obtener 1 intento más, una vez por carrera, o termina aquí.', 'Veja um anúncio curto para ganhar mais 1 tentativa, uma vez por corrida, ou termine aqui.', '短い広告を見るとチャンスが1回増えます(1回のマラソンで1度だけ)。ここで終えることもできます。', '觀看短廣告可多得 1 次機會（每次馬拉松限一次），或在此結束。'],
    'End the run': ['दौड़ खत्म करें', 'Terminar', 'Terminar', '終了する', '結束'],
    'Keep playing': ['खेलते रहें', 'Seguir jugando', 'Continuar jogando', 'プレイを続ける', '繼續玩'],

    /* the Levels menu */
    'Levels': ['लेवल', 'Niveles', 'Níveis', 'レベル', '關卡'],
    'Continue': ['आगे बढ़ें', 'Continuar', 'Continuar', '続ける', '繼續'],
    'New today': ['आज नई', 'Nuevo hoy', 'Novo hoje', '今日の新作', '今日新關'],
    'Done, streak {n}': ['पूरी, लगातार {n} दिन', 'Hecho, racha {n}', 'Feito, série {n}', '完了、連続{n}日', '已完成，連續 {n} 天'],
    'After level {n}': ['लेवल {n} के बाद', 'Tras el nivel {n}', 'Após o nível {n}', 'レベル{n}クリア後', '通過第 {n} 關後'],
    'Best {n}': ['सर्वश्रेष्ठ {n}', 'Récord {n}', 'Recorde {n}', 'ベスト{n}', '最佳 {n}'],
    'How far can you go?': ['कितनी दूर जा सकते हैं?', '¿Hasta dónde llegas?', 'Até onde você vai?', 'どこまで行ける?', '你能走多遠？'],
    '{name} colours': ['{name} रंग', 'Colores {name}', 'Cores {name}', '{name}の色', '{name}配色'],
    '{name} colours, needs {n} stars, you have {have}': ['{name} रंग, {n} सितारे चाहिए, आपके पास {have}', 'Colores {name}, requiere {n} estrellas, tienes {have}', 'Cores {name}, requer {n} estrelas, você tem {have}', '{name}の色、スター{n}個必要、現在{have}個', '{name}配色，需要 {n} 顆星，你有 {have} 顆'],
    '{n} of 30': ['30 में से {n}', '{n} de 30', '{n} de 30', '{n}/30', '{n}/30'],
    'Levels {a} to {b}': ['लेवल {a} से {b}', 'Niveles {a} a {b}', 'Níveis {a} a {b}', 'レベル{a}〜{b}', '第 {a} 到 {b} 關'],
    'Level {n}, locked': ['लेवल {n}, बंद', 'Nivel {n}, bloqueado', 'Nível {n}, bloqueado', 'レベル{n}、ロック中', '第 {n} 關，未解鎖'],
    'Level {n}, {s} stars': ['लेवल {n}, {s} सितारे', 'Nivel {n}, {s} estrellas', 'Nível {n}, {s} estrelas', 'レベル{n}、スター{s}個', '第 {n} 關，{s} 顆星'],
    'Language': ['भाषा', 'Idioma', 'Idioma', '言語', '語言'],
    'Start over': ['शुरू से शुरू करें', 'Borrar progreso', 'Apagar progresso', '最初からやり直す', '清除進度'],
    'Start over?': ['शुरू से शुरू करें?', '¿Borrar progreso?', 'Apagar progresso?', '最初からやり直しますか?', '要清除進度嗎？'],
    'This clears your levels, stars, gold trumpets, daily streak and best Marathon. It cannot be undone.': ['इससे आपके लेवल, सितारे, सोने की तुरहियाँ, लगातार दिन और सबसे अच्छी मैराथन मिट जाएँगे। इसे वापस नहीं लाया जा सकता।', 'Se borrarán tus niveles, estrellas, trompetas de oro, días seguidos y tu mejor Maratón. No se puede deshacer.', 'Isso apaga seus níveis, estrelas, trompetes de ouro, dias seguidos e sua melhor Maratona. Não dá para desfazer.', 'レベル、スター、金のトランペット、連続日数、マラソンの記録がすべて消えます。元には戻せません。', '這會清除你的關卡、星星、金小號、連續天數和馬拉松最佳紀錄，而且無法復原。'],
    'Keep my progress': ['मेरी प्रगति रखें', 'Conservar mi progreso', 'Manter meu progresso', '記録を残す', '保留進度'],

    /* progress that a browser lost */
    'Played before?': ['पहले खेल चुके हैं?', '¿Ya jugaste?', 'Já jogou antes?', '前に遊んだ?', '之前玩過？'],
    'Which level were you on?': ['आप किस लेवल पर थे?', '¿En qué nivel ibas?', 'Em que nível você estava?', 'どのレベルまで進んだ?', '你玩到第幾關？'],
    'Pick it and go on from there. Stars and trumpets start again.': ['उसे चुनें और वहीं से आगे खेलें। सितारे और तुरहियाँ फिर से जमा होंगी।', 'Elígelo y sigue desde ahí. Las estrellas y trompetas empiezan de cero.', 'Escolha e continue dali. As estrelas e os trompetes recomeçam do zero.', '選んだレベルから続けられます。スターとトランペットは最初からです。', '選好就能從那裡繼續。星星和小號會重新計算。'],
    'Keep your levels': ['अपने लेवल बचाएँ', 'Guarda tus niveles', 'Guarde seus níveis', 'レベルを残そう', '保留你的關卡'],
    'This browser forgets your levels here once it is closed. On our own page they stay, and you go on from the same level.': ['यह ब्राउज़र बंद होते ही यहाँ के आपके लेवल भूल जाता है। हमारे अपने पेज पर वे बने रहते हैं, और आप उसी लेवल से आगे खेलेंगे।', 'Este navegador olvida aquí tus niveles al cerrarse. En nuestra página se conservan y sigues desde el mismo nivel.', 'Este navegador esquece seus níveis aqui quando é fechado. Na nossa página eles ficam, e você continua do mesmo nível.', 'このブラウザを閉じると、ここでのレベルは消えてしまいます。公式ページなら残り、同じレベルから続けられます。', '關閉瀏覽器後，這裡的關卡紀錄就會消失。在我們的網頁上會保留，並可從同一關繼續。'],
    'Go on there': ['वहाँ आगे खेलें', 'Seguir allí', 'Continuar lá', 'そちらで続ける', '到那裡繼續'],
    'Stay here': ['यहीं रहें', 'Quedarme aquí', 'Ficar aqui', 'ここで続ける', '留在這裡'],

    /* places and colours */
    'Village Green': ['गाँव का मैदान', 'Prado del Pueblo', 'Campo da Vila', '村の広場', '村莊綠地'],
    'Market Street': ['बाज़ार वाली गली', 'Calle del Mercado', 'Rua do Mercado', '市場通り', '市集街'],
    'Old Bridge': ['पुराना पुल', 'Puente Viejo', 'Ponte Velha', '古い橋', '老橋'],
    'Harbour Front': ['बंदरगाह किनारा', 'Paseo del Puerto', 'Beira do Porto', '港の岸辺', '港灣岸邊'],
    'Station Square': ['स्टेशन चौक', 'Plaza de la Estación', 'Praça da Estação', '駅前広場', '車站廣場'],
    'Orchard Lane': ['बाग वाली गली', 'Camino del Huerto', 'Alameda do Pomar', '果樹園の小道', '果園小徑'],
    'Fairground': ['मेला मैदान', 'La Feria', 'Parque da Feira', 'お祭り広場', '遊園地'],
    'Castle Hill': ['किले की पहाड़ी', 'Colina del Castillo', 'Colina do Castelo', '城の丘', '城堡山'],
    'Grand Avenue': ['शाही मार्ग', 'Gran Avenida', 'Grande Avenida', '大通り', '林蔭大道'],
    'Festival Stage': ['उत्सव का मंच', 'Escenario del Festival', 'Palco do Festival', 'フェスのステージ', '慶典舞台'],
    'Encore': ['एक बार और', 'Bis', 'Bis', 'アンコール', '安可'],
    'Daylight': ['दिन', 'Día', 'Dia', '昼', '白晝'],
    'Evening': ['शाम', 'Noche', 'Noite', '夜', '夜晚'],
    'Ink': ['स्याही', 'Tinta', 'Tinta', '墨', '墨色'],
    'Plum': ['जामुनी', 'Ciruela', 'Ameixa', '梅', '梅紫'],
  };
  let at = 0;
  /* The first language of the list that the browser asks for, or English. */
  function pick(wanted) {
    for (const w of wanted || []) {
      const base = String(w).toLowerCase().split('-')[0], i = LANGS.findIndex(([code]) => code.split('-')[0] === base);
      if (i >= 0) return LANGS[i][0];
    }
    return 'en';
  }
  root.BandText = {
    LANGS, WORDS, pick,
    use(code) { at = Math.max(0, LANGS.findIndex(([c]) => c === code)); return LANGS[at][0]; },
    lang: () => LANGS[at][0],
    t(key, v) {
      const forms = ((at && WORDS[key] && WORDS[key][at - 1]) || key).split('|');
      return (forms.length > 1 && v && v.n !== 1 ? forms[1] : forms[0]).replace(/\{(\w+)\}/g, (all, k) => (v && k in v ? v[k] : all));
    },
  };
})(typeof window === 'undefined' ? module.exports : window);
