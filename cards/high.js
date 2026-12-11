"use strict";

cardTemplates.high = {
  draw(g, data, range) {
    const jade="#1b3d33", paper="#f7f2df", gold="#b28e53", moss="#4d6757";
    g.block(0, 0, 1080, 1440, jade);
    g.frame(19, 19, 1042, 1402, 40, paper, "#cfb077", 4);
    g.frame(34, 34, 1012, 1372, 28, null, "#d0ba8a", 1);

    g.image(58, 58, 964, 729, 23);
    g.frame(57, 57, 966, 731, 23, null, gold, 2);
    g.text(data.name + "预估", 84, 854, g.type.label, moss);
    g.text(data.total, 81, 973, g.type.score, jade, "left", 550);
    g.text("/ 710", 995, 855, g.type.label, moss, "right");
    g.text(range, 995, 928, g.type.detail, moss, "right", 370);
    g.line([[84, 1001], [996, 1001]], gold, 2);
    g.subjects(data.parts, [234, 540, 846], 1053, 1114, jade, moss);
    g.line([[387, 1024], [387, 1112]], "#cdb785");
    g.line([[693, 1024], [693, 1112]], "#cdb785");

    g.frame(66, 1171, 948, 170, 9, "#e6ead8", null);
    g.line([[68, 1185], [68, 1327]], gold, 3);
    g.paragraph(data.message.title, 91, 1277, 895, 56, g.type.note, jade);
  }
};