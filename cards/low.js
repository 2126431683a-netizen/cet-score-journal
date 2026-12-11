"use strict";

cardTemplates.low = {
  draw(g, data, range) {
    const fir="#18362d", dark="#142a24", candle="#ecd09b", ivory="#fbf3db", muted="#bfd3be";
    g.block(0, 0, 1080, 1440, g.gradient(0,0,1080,1440,[[0,dark],[.53,fir],[1,"#244235"]]));
    g.frame(21, 21, 1038, 1398, 37, null, "#b1aa6a", 3);
    g.frame(35, 35, 1010, 1370, 28, null, "#64785b", 1);
    g.image(69, 59, 942, 694, 24);
    g.frame(68, 58, 944, 696, 24, null, "#bea873", 2);

    g.text(data.name + "预估", 84, 825, g.type.label, muted);
    g.text(data.total, 80, 933, g.type.score, ivory, "left", 543);
    g.text("/ 710", 995, 825, g.type.label, muted, "right");
    g.text(range, 995, 883, g.type.detail, candle, "right", 373);
    g.line([[84, 959], [996, 959]], "#7f8a6e");
    g.subjects(data.parts, [234, 540, 846], 1011, 1072, ivory, muted);
    g.line([[387, 986], [387, 1070]], "#637a60");
    g.line([[693, 986], [693, 1070]], "#637a60");

    g.frame(70, 1136, 940, 180, 15, "#f3e9cb", "#b3a473", 1);
    g.paragraph(data.message.title, 96, 1245, 886, 56, g.type.note, fir);
  }
};