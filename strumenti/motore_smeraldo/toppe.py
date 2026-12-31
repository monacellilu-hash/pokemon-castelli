{
# coordinate dei Pokemon: quelle del nostro schermo di lotta, scritte a ogni mossa
'battle_anim_mons':[("static const struct UCoords8 sBattlerCoords","struct UCoords8 sBattlerCoords"),
  ("    if (a3)\n    {\n        if (GetBattlerSide(battler) == B_SIDE_PLAYER)\n            y += 8;\n        if (y > DISPLAY_HEIGHT - MON_PIC_HEIGHT + 8)\n            y = DISPLAY_HEIGHT - MON_PIC_HEIGHT + 8;\n    }\n","")],
'battle_anim':[("static void LoadMoveBg(u16 bgId)\n{","extern u8 msFondoNostro;\nstatic void LoadMoveBg(u16 bgId)\n{\n    msFondoNostro=0;")],
# altezza visibile: 112 righe sul GBA, 180 da noi
'battle_anim_dark':[("i < 112;","i < 180;"),],
'battle_anim_ghost':[("bottom = 112;","bottom = 180;")],
'battle_anim_effects_3':[("y < 160;","y < 180;"),("WIN_RANGE(120, DISPLAY_HEIGHT)","WIN_RANGE(DISPLAY_HEIGHT, DISPLAY_HEIGHT)")],
'battle_anim_normal':[("(sprite->sShakePtrLo | (sprite->sShakePtrHi << 16))","((u16)sprite->sShakePtrLo | (sprite->sShakePtrHi << 16))")],
'battle_anim_electric':[("sprite->data[7] % sprite->data[4] == 0","!sprite->data[4] || sprite->data[7] % sprite->data[4] == 0")],
 'battle_anim_effects_2':[("static void AnimTask_HeartsBackground_Step(u8 taskId)\n{","static void AnimTask_HeartsBackground_Step(u8 taskId)\n{\n    { u16 *m = (u16 *)BG_SCREEN_ADDR(GetAnimBgAttribute(1, BG_ANIM_SCREEN_BASE_BLOCK)); int i; for (i = 0; i < 32 * 3; i++) m[20 * 32 + i] = m[17 * 32 + i]; }")],
# Fanghiglia (e Surf): l'onda arriva fino in fondo allo schermo
'battle_anim_water':[("i < 160;","i < 180;"),("gTasks[taskId2].data[5] = 112;","gTasks[taskId2].data[5] = 180;"),
  ("else if (++task->data[5] > 111)","else if ((task->data[5] += 1 + (++task->data[6] % 5 < 3)) > 179)"),
  ("    *BGptrY += gTasks[taskId].data[1];\n    GetBattleAnimBg1Data","    *BGptrY += gTasks[taskId].data[1];\n    if (gTasks[taskId].data[1] < 0 && ++gTasks[taskId].data[7] % 5 < 3 && *BGptrY > 256 - 180) *BGptrY -= 1;\n    GetBattleAnimBg1Data")],
'battle_anim_ground':[("newTask->data[2] = (64 - GetBattlerSpriteCoord(battler, BATTLER_COORD_Y_PIC_OFFSET)) & 0xFF;","newTask->data[2] = (64 - GetBattlerSpriteCoord(battler, BATTLER_COORD_Y_PIC_OFFSET) * 112 / 180) & 0xFF;")],
}
