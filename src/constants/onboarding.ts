export type TourEmoji = 'smile' | 'hearts' | 'party' | 'grin' | 'hearteyes' | 'winking'
export type TourPlacement = 'center' | 'top' | 'bottom' | 'left' | 'right'
export type TourSegment = 'home' | 'city' | 'spot' | 'journal'

export interface TourStep {
  key: string
  target?: string
  placement: TourPlacement
  emoji: TourEmoji
  title: string
  content: string
}

export const TOUR_SEGMENTS: Record<TourSegment, TourStep[]> = {
  home: [
    {
      key: 'welcome',
      placement: 'center',
      emoji: 'party',
      title: '欢迎来到拾光旅行',
      content: '初次见面，先花半分钟，跟着使用指南熟悉一下这份旅行地图的大致使用流程吧~'
    },
    {
      key: 'nav-home',
      target: '[data-tour="nav-home"]',
      placement: 'bottom',
      emoji: 'grin',
      title: '探索地图',
      content: '点这里回到中国地图主页，点击从地图上的城市标记即可查看该城市的景点'
    },
    {
      key: 'nav-journal',
      target: '[data-tour="nav-journal"]',
      placement: 'bottom',
      emoji: 'hearteyes',
      title: '我的旅行手账',
      content: '收藏的想去清单、行程规划和浏览记录都收在这里，如果想保存需要先登录哦。'
    },
    {
      key: 'login',
      target: '[data-tour="login"]',
      placement: 'bottom',
      emoji: 'winking',
      title: '登录',
      content: '输入手机号与昵称即可登录，您的信息与数据仅用于校验，只会存在本机浏览器中，不会上传到其他地方。'
    },
    {
      key: 'search',
      target: '[data-tour="search"]',
      placement: 'bottom',
      emoji: 'smile',
      title: '搜景点',
      content: '输入景点名或标签（比如「夜景」），下拉里直接跳到对应景点详情。'
    },
    {
      key: 'map',
      target: '[data-tour="map"]',
      placement: 'top',
      emoji: 'party',
      title: '从地图出发',
      content: '点击地图上带缩略图的城市标记，就能进入这座城市的小地图和景点清单。'
    },
    {
      key: 'cities',
      target: '[data-tour="cities"]',
      placement: 'top',
      emoji: 'hearts',
      title: '城市快捷入口',
      content: '底图加载慢时，也可以直接点这里的城市卡片进入。'
    },
    {
      key: 'done',
      placement: 'center',
      emoji: 'hearteyes',
      title: '准备出发啦',
      content: '引导就到这里。拾光旅行随时等待你来探索，祝你玩得开心～'
    }
  ],
  city: [
    {
      key: 'city-head',
      target: '[data-tour="city-head"]',
      placement: 'bottom',
      emoji: 'grin',
      title: '这座城市',
      content: '从这里可以看到城市名、标语和景点数量等总体信息。'
    },
    {
      key: 'city-map',
      target: '[data-tour="city-map"]',
      placement: 'bottom',
      emoji: 'party',
      title: '城市小地图',
      content: '点击地图上的景点标记，就能进入对应景点的详情页。'
    },
    {
      key: 'city-legend',
      target: '[data-tour="city-legend"]',
      placement: 'bottom',
      emoji: 'smile',
      title: '地图图例',
      content: '绿色标记为免费景点，红色标记为需购票的景点。'
    },
    {
      key: 'city-sort',
      target: '[data-tour="city-sort"]',
      placement: 'bottom',
      emoji: 'winking',
      title: '切换排序方式',
      content: '可以在下拉里切换推荐指数高低或按名称排序。'
    },
    {
      key: 'city-spots',
      target: '[data-tour="city-spots"]',
      placement: 'top',
      emoji: 'hearts',
      title: '景点清单',
      content: '每张卡片都有照片、星级、门票、游玩时长和标签，点击查看详情。'
    }
  ],
  spot: [
    {
      key: 'spot-detail',
      target: '[data-tour="spot-detail"]',
      placement: 'bottom',
      emoji: 'grin',
      title: '景点详情',
      content: '这里可以看到景点照片、星级、门票、游玩时长、标签和介绍等'
    },
    {
      key: 'spot-favorite',
      target: '[data-tour="spot-favorite"]',
      placement: 'bottom',
      emoji: 'hearts',
      title: '收藏 ❤️',
      content: '登录后，点击爱心即可将景点收录到「想去清单」中。'
    },
    {
      key: 'spot-add-plan',
      target: '[data-tour="spot-add-plan"]',
      placement: 'bottom',
      emoji: 'party',
      title: '加入行程',
      content: '把它加入行程待选，之后在行程规划中可快速安排到某一天。'
    },
    {
      key: 'spot-share',
      target: '[data-tour="spot-share"]',
      placement: 'bottom',
      emoji: 'winking',
      title: '分享',
      content: '复制这个景点的链接，分享给同行的朋友。'
    },
    {
      key: 'spot-similar',
      target: '[data-tour="spot-similar"]',
      placement: 'top',
      emoji: 'smile',
      title: '同城还可以去',
      content: '同城还有这些地方，感兴趣就再看看吧～'
    }
  ],
  journal: [
    {
      key: 'journal-account',
      target: '[data-tour="journal-account"]',
      placement: 'bottom',
      emoji: 'grin',
      title: '你的手账',
      content: '这里会显示登录状态和昵称。'
    },
    {
      key: 'journal-tabs',
      target: '[data-tour="journal-tabs"]',
      placement: 'bottom',
      emoji: 'party',
      title: '三个分区',
      content: '「想去清单」收录收藏的景点，「行程规划」用来安排行程，「浏览记录」中可查看浏览过的景点。'
    },
    {
      key: 'journal-wish',
      target: '[data-tour="journal-wish"]',
      placement: 'bottom',
      emoji: 'hearts',
      title: '想去清单',
      content: '在景点页收藏的景点，都会收录在这里。'
    },
    {
      key: 'journey-intro',
      placement: 'center',
      emoji: 'winking',
      title: '行程规划 ✍️',
      content: '点上方「行程规划」标签：填写旅行主题、起止日期、大致安排等，最后点击保存，一次行程规划就完成啦。'
    },
    {
      key: 'visit-intro',
      placement: 'center',
      emoji: 'hearteyes',
      title: '浏览记录 📸',
      content: '点「浏览记录」标签，浏览过的景点会自动生成一面照片墙，帮你留住旅途回忆。'
    }
  ]
}