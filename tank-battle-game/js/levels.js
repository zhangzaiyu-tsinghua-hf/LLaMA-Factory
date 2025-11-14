// 关卡数据配置
// B: 砖墙, S: 钢墙, W: 水, G: 草, I: 冰, H: 基地, 空格: 空地

const LEVELS = [
    // 第1关 - 简单入门
    {
        name: '第1关 - 新兵训练',
        map: [
            '                          ',
            '                          ',
            '  BB    BB    BB    BB    ',
            '  BB    BB    BB    BB    ',
            '                          ',
            '    SSSS        SSSS      ',
            '    SSSS        SSSS      ',
            '                          ',
            '  WW          GG      WW  ',
            '  WW          GG      WW  ',
            '                          ',
            '      BB  BB  BB  BB      ',
            '      BB  BB  BB  BB      ',
            '                          ',
            '  GG                  GG  ',
            '  GG                  GG  ',
            '                          ',
            '      SSSS    SSSS        ',
            '                          ',
            '                          ',
            '  BB                  BB  ',
            '  BB                  BB  ',
            '        BB      BB        ',
            '        BB  HH  BB        ',
            '            HH            ',
            '                          '
        ],
        enemies: [
            { type: 'normal', count: 10 },
            { type: 'fast', count: 3 }
        ],
        maxEnemiesOnScreen: 4
    },

    // 第2关 - 迷宫挑战
    {
        name: '第2关 - 迷宫突围',
        map: [
            '                          ',
            '  BBBBBBBB    BBBBBBBB    ',
            '  BB      BB  BB      BB  ',
            '  BB  SS  BB  BB  SS  BB  ',
            '  BB  SS      BB  SS  BB  ',
            '      SS  WW      SS      ',
            '  GGGGGG  WW  GGGGGG  GG  ',
            '          WW          GG  ',
            '  SS                  SS  ',
            '  SS  BBBBBBBBBBBB    SS  ',
            '      BB          BB      ',
            '  WW  BB  SSSSSS  BB  WW  ',
            '  WW      SSSSSS      WW  ',
            '      BB          BB      ',
            '  SS  BBBBBBBBBBBB    SS  ',
            '  SS                  SS  ',
            '          WW              ',
            '  GGGGGG  WW  GGGGGG      ',
            '      SS  WW      SS  GG  ',
            '  BB  SS      BB  SS  GG  ',
            '  BB  SS  BB  BB  SS  BB  ',
            '  BB      BB  BB      BB  ',
            '  BBBBBBBB    BBBBBB  BB  ',
            '        BBBB  BB  HH  BB  ',
            '            SSSS  HH      ',
            '                          '
        ],
        enemies: [
            { type: 'normal', count: 8 },
            { type: 'fast', count: 5 },
            { type: 'heavy', count: 2 }
        ],
        maxEnemiesOnScreen: 5
    },

    // 第3关 - 水域战场
    {
        name: '第3关 - 水域战场',
        map: [
            '                          ',
            '    GGGG          GGGG    ',
            '    GGGG          GGGG    ',
            '  BB    BB      BB    BB  ',
            '  BB    BB      BB    BB  ',
            '      WWWWWWWWWW          ',
            '  SS  WWWWWWWWWW      SS  ',
            '  SS  WWWWWWWWWW      SS  ',
            '      WWWWWWWWWW          ',
            '                          ',
            '  BBBB          BBBB  GG  ',
            '              SSSS    GG  ',
            '    WWWW      SSSS        ',
            '    WWWW                  ',
            '                  BBBB    ',
            '  GG  SSSS            BB  ',
            '  GG  SSSS        WWWWBB  ',
            '                  WWWW    ',
            '      WWWWWW      WWWW    ',
            '      WWWWWW              ',
            '  BB  WWWWWW  SS      BB  ',
            '  BB          SS      BB  ',
            '        GGGG    BBBB      ',
            '        GGGG  SSHHSS      ',
            '              SSHH        ',
            '                          '
        ],
        enemies: [
            { type: 'normal', count: 6 },
            { type: 'fast', count: 6 },
            { type: 'heavy', count: 3 }
        ],
        maxEnemiesOnScreen: 6
    },

    // 第4关 - 冰雪要塞
    {
        name: '第4关 - 冰雪要塞',
        map: [
            '                          ',
            '  IIIIII          IIIIII  ',
            '  IIIIII          IIIIII  ',
            '      SSSSSSSSSSSS        ',
            '      SS        SS        ',
            '  BB  SS  GGGG  SS    BB  ',
            '  BB  SS  GGGG  SS    BB  ',
            '      SS        SS        ',
            '      SSSSSSSSSSSS        ',
            '  IIIIII          IIIIII  ',
            '  IIIIII  BBBBBB  IIIIII  ',
            '          BB  BB          ',
            '  WW  SS  BB  BB  SS  WW  ',
            '  WW  SS          SS  WW  ',
            '          BB  BB          ',
            '  IIIIII  BBBBBB  IIIIII  ',
            '  IIIIII          IIIIII  ',
            '      SSSSSSSSSSSS        ',
            '      SS        SS        ',
            '  BB  SS  IIII  SS    BB  ',
            '  BB  SS  IIII  SS    BB  ',
            '      SS        SS        ',
            '      SSSSSSSSSSSS        ',
            '  IIIIII  SSHHSS  IIIIII  ',
            '  IIIIII  SSHH    IIIIII  ',
            '                          '
        ],
        enemies: [
            { type: 'normal', count: 5 },
            { type: 'fast', count: 7 },
            { type: 'heavy', count: 4 },
            { type: 'boss', count: 1 }
        ],
        maxEnemiesOnScreen: 6
    },

    // 第5关 - 终极挑战
    {
        name: '第5关 - 终极决战',
        map: [
            '  SSSSSSSSSSSSSSSSSSSSSS  ',
            '  S                    S  ',
            '  S  BB  GG  WW  II  BBS  ',
            '  S  BB  GG  WW  II  BBS  ',
            '  S                    S  ',
            '  S    SSSS    SSSS    S  ',
            '  S    S  BBBB  S      S  ',
            '  S       BBBB         S  ',
            '  S  WW            WW  S  ',
            '  S  WW    GGGG    WW  S  ',
            '  S        GGGG        S  ',
            '  S    BBBB    BBBB    S  ',
            '  S    BBBB    BBBB    S  ',
            '  S                    S  ',
            '  S  II  SSSSSSSS  II  S  ',
            '  S  II  SS    SS  II  S  ',
            '  S      SS    SS      S  ',
            '  S  GG            GG  S  ',
            '  S  GG  BB    BB  GG  S  ',
            '  S      BB    BB      S  ',
            '  S  WW            WW  S  ',
            '  S  WW  SSSSSSSS  WW  S  ',
            '  S      S      S      S  ',
            '  S    SSS  HH  SSS    S  ',
            '  S         HH         S  ',
            '  SSSSSSSSSSSSSSSSSSSSSS  '
        ],
        enemies: [
            { type: 'normal', count: 5 },
            { type: 'fast', count: 8 },
            { type: 'heavy', count: 6 },
            { type: 'boss', count: 3 }
        ],
        maxEnemiesOnScreen: 8
    }
];

// 获取关卡数据
function getLevel(levelNumber) {
    if (levelNumber < 1 || levelNumber > LEVELS.length) {
        return null;
    }
    return LEVELS[levelNumber - 1];
}

// 获取总关卡数
function getTotalLevels() {
    return LEVELS.length;
}
