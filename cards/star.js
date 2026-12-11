"use strict";

cardTemplates.star = {
  draw(g, data, range) {
    const navy = "#0d1629", white = "#fff0d4", gold = "#e1be84", muted = "#c1d0df";
    g.block(0, 0, 1080, 1440, navy);
    g.image(33, 34, 1014, 760, 24);
    g.block(33, 34, 1014, 760, g.gradient(0, 34, 0, 794, [
      [0, "rgba(9,16,32,.18)"], [.23, "rgba(9,16,32,0)"],
      [.7, "rgba(10,17,32,0)"], [1, navy]
    ]));
    const metal = g.gradient(0, 0, 1080, 1440, [[0, "#e9cc97"], [.35, "#96724e"], [.65, "#f6dca7"], [1, "#947252"]]);
    g.frame(22, 22, 1036, 1396, 27, null, metal, 3);
    g.frame(35, 35, 1010, 1370, 21, null, "rgba(225,190,132,.57)", 1);
    g.line([[84, 761], [488, 761], [513, 775], [566, 775], [591, 761], [996, 761]], metal, 2);
    g.diamond(540, 775, 8, gold);

    g.text(data.name + "预估", 84, 830, g.type.label, gold);
    g.text(data.total, 80, 974, g.type.score, white, "left", 540);
    g.text("/ 710", 990, 856, g.type.label, muted, "right");
    g.text(range, 990, 927, g.type.detail, gold, "right", 370);
    g.frame(81, 1007, 918, 123, 14, "#1c2a40", "#475a70", 1);
    g.subjects(data.parts, [234, 540, 846], 1054, 1108, white, muted);
    g.line([[387, 1033], [387, 1108]], "#536679");
    g.line([[693, 1033], [693, 1108]], "#536679");

    g.paragraph(data.message.title, 84, 1263, 912, 56, g.type.note, gold);
  }
};