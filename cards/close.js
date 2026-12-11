"use strict";

cardTemplates.close = {
  draw(g, data, range) {
    const plum="#302032", cream="#fff1dd", coral="#e6ad91", ink="#4c2e40", muted="#76536a";
    g.block(0, 0, 1080, 1440, plum);
    g.image(24, 27, 1032, 728, 27);
    g.block(24, 27, 1032, 728, g.gradient(0, 27, 0, 755, [
      [0, "rgba(48,32,50,.13)"], [.23, "rgba(48,32,50,0)"],
      [.78, "rgba(48,32,50,.04)"], [1, plum]
    ]));
    g.frame(20, 20, 1040, 1400, 31, null, coral, 3);
    g.frame(33, 33, 1014, 1374, 23, null, "rgba(226,166,146,.65)", 1);

    g.frame(59, 721, 962, 642, 20, "#fceede", "#e4ad96", 2);
    g.text(data.name + "预估", 93, 783, g.type.label, muted);
    g.text(data.total, 89, 926, g.type.score, ink, "left", 535);
    g.text("/ 710", 986, 809, g.type.label, muted, "right");
    g.text(range, 986, 877, g.type.detail, muted, "right", 368);
    g.line([[92, 952], [988, 952]], "#c7998e", 2);
    g.subjects(data.parts, [240, 540, 840], 997, 1060, ink, muted);
    g.line([[390, 976], [390, 1057]], "#d8a99d");
    g.line([[690, 976], [690, 1057]], "#d8a99d");
    g.line([[105, 1091], [486, 1091]], "#b98179", 1);
    g.line([[594, 1091], [975, 1091]], "#b98179", 1);
    g.diamond(540, 1091, 10, "#b77e76");
    g.paragraph(data.message.title, 540, 1239, 878, 56, g.type.note, ink, "center");
  }
};