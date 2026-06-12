## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端展示层"
        A1["3D场景渲染引擎 (Three.js + R3F)"]
        A2["UI组件层 (React + TailwindCSS)"]
        A3["数据可视化层 (ECharts)"]
        A4["状态管理层 (Zustand)"]
    end
    
    subgraph "业务逻辑层"
        B1["选手监控模块"]
        B2["医疗预警模块"]
        B3["物资管理模块"]
        B4["交通管制模块"]
        B5["媒体调度模块"]
        B6["应急疏散模块"]
        B7["报表导出模块"]
    end
    
    subgraph "数据服务层"
        C1["模拟数据生成器 (Mock Data)"]
        C2["实时数据模拟器"]
        C3["本地存储 (IndexedDB)"]
    end
    
    subgraph "外部服务"
        D1["Excel导出 (SheetJS)"]
        D2["3D后处理 (Postprocessing)"]
    end
    
    A1 --> B1
    A1 --> B2
    A1 --> B3
    A1 --> B4
    A1 --> B5
    A1 --> B6
    A2 --> B1
    A2 --> B2
    A2 --> B3
    A2 --> B4
    A2 --> B5
    A2 --> B6
    A2 --> B7
    A3 --> B1
    A3 --> B2
    A3 --> B7
    A4 --> B1
    A4 --> B2
    A4 --> B3
    A4 --> B4
    A4 --> B5
    A4 --> B6
    
    B1 --> C1
    B1 --> C2
    B2 --> C1
    B2 --> C2
    B3 --> C1
    B3 --> C2
    B3 --> C3
    B4 --> C1
    B5 --> C1
    B5 --> C2
    B6 --> C1
    B7 --> C3
    B7 --> D1
    
    A1 --> D2
```

## 2. 技术说明

- **前端框架**: React@18 + TypeScript@5
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + CSS Variables
- **3D引擎**: three@0.160 + @react-three/fiber@8 + @react-three/drei@9 + @react-three/postprocessing@2
- **状态管理**: Zustand@4
- **数据可视化**: echarts@5 + echarts-for-react@3
- **Excel导出**: xlsx@0.18 (SheetJS)
- **后端**: 无（纯前端实现，使用Mock数据模拟实时数据流）
- **数据存储**: IndexedDB（本地持久化）

## 3. 路由定义

| 路由 | 页面名称 | 用途 |
|------|----------|------|
| / | 3D主控制台 | 全场景3D可视化+左右数据面板 |
| /runners | 选手监控面板 | 选手数据列表+统计图表 |
| /medical | 医疗调度面板 | 预警列表+医疗站状态 |
| /supply | 物资管理面板 | 库存总览+审批流程 |
| /traffic | 交通管制面板 | 管制方案+3D封路模拟 |
| /media | 媒体指挥面板 | 设备调度+热点追踪 |
| /emergency | 应急指挥面板 | 一键疏散+进度监控 |
| /reports | 数据报表面板 | 运营数据+日报导出 |

## 4. 核心数据类型定义

```typescript
// 选手数据
interface Runner {
  id: string;
  bibNumber: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  position: { x: number; y: number; z: number };
  heartRate: number;
  bloodOxygen: number;
  pace: number;
  distance: number;
  predictedFinishTime: number;
  isAbnormal: boolean;
  isRecordBreaking: boolean;
  segmentId: number;
}

// 医疗站
interface MedicalStation {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  doctors: number;
  ambulances: number;
  status: 'normal' | 'busy' | 'emergency';
}

// 补给点
interface SupplyStation {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  waterStock: number;
  waterMax: number;
  gelStock: number;
  gelMax: number;
  status: 'normal' | 'low' | 'critical';
}

// 医疗预警
interface MedicalAlert {
  id: string;
  runnerId: string;
  type: 'heartRate' | 'bloodOxygen';
  severity: 'warning' | 'critical';
  value: number;
  timestamp: number;
  status: 'pending' | 'dispatched' | 'resolved';
  medicalStationId: string;
  rescuePath: { x: number; y: number; z: number }[];
}

// 补货申请
interface SupplyRequest {
  id: string;
  stationId: string;
  items: { type: 'water' | 'gel'; quantity: number }[];
  status: 'pending_leader' | 'pending_material' | 'pending_director' | 'approved' | 'rejected' | 'delivering' | 'delivered';
  approvals: { role: string; status: 'approved' | 'rejected'; time?: number }[];
  deliveryPath?: { x: number; y: number; z: number }[];
  createdAt: number;
}

// 志愿者
interface Volunteer {
  id: string;
  name: string;
  position: { x: number; y: number; z: number };
  role: string;
  inDangerZone: boolean;
}

// 赛道分段
interface TrackSegment {
  id: number;
  startDistance: number;
  endDistance: number;
  runnerCount: number;
  density: number;
  densityLevel: 'normal' | 'warning' | 'critical';
  centerPosition: { x: number; y: number; z: number };
}

// 交通管制方案
interface TrafficControlPlan {
  id: string;
  name: string;
  segments: { start: number; end: number }[];
  signoffs: { role: 'police' | 'committee' | 'government'; status: 'pending' | 'approved' | 'rejected' }[];
  status: 'draft' | 'signing' | 'approved' | 'active' | 'completed';
  diversionPath: { x: number; y: number; z: number }[];
}

// 转播车/无人机
interface MediaVehicle {
  id: string;
  type: 'broadcast' | 'drone';
  name: string;
  position: { x: number; y: number; z: number };
  status: 'idle' | 'following' | 'patrolling' | 'returning';
  targetId?: string;
  assignedPath?: { x: number; y: number; z: number }[];
}
```

## 5. 核心目录结构

```
src/
├── components/
│   ├── three/                    # 3D场景组件
│   │   ├── MarathonScene.tsx     # 主3D场景容器
│   │   ├── Track.tsx             # 赛道模型
│   │   ├── Arch.tsx              # 起终点拱门
│   │   ├── RunnerPoints.tsx      # 选手光点（InstancedMesh）
│   │   ├── MedicalStations.tsx   # 医疗站模型
│   │   ├── SupplyStations.tsx    # 补给站模型
│   │   ├── TimingMats.tsx        # 计时毯
│   │   ├── Volunteers.tsx        # 志愿者模型
│   │   ├── DensityHeatmap.tsx    # 密度热力图
│   │   ├── PathAnimations.tsx    # 路径动画（救援/配送/疏散）
│   │   ├── TrafficBarriers.tsx   # 交通管制围栏
│   │   ├── MediaVehicles.tsx     # 转播车/无人机
│   │   └── Effects.tsx           # 后处理效果
│   ├── ui/                       # UI组件
│   │   ├── Sidebar.tsx           # 左侧导航
│   │   ├── RightPanel.tsx        # 右侧数据面板
│   │   ├── StatusBar.tsx         # 底部状态栏
│   │   ├── RunnerDetail.tsx      # 选手详情弹窗
│   │   ├── AlertCard.tsx         # 预警卡片
│   │   ├── ApprovalFlow.tsx      # 审批流程组件
│   │   └── StatCard.tsx          # 统计卡片
│   └── pages/                    # 页面组件
│       ├── Dashboard.tsx         # 主控制台
│       ├── Runners.tsx           # 选手监控
│       ├── Medical.tsx           # 医疗调度
│       ├── Supply.tsx            # 物资管理
│       ├── Traffic.tsx           # 交通管制
│       ├── Media.tsx             # 媒体指挥
│       ├── Emergency.tsx         # 应急指挥
│       └── Reports.tsx           # 数据报表
├── store/                        # 状态管理
│   ├── useRunnerStore.ts
│   ├── useMedicalStore.ts
│   ├── useSupplyStore.ts
│   ├── useTrafficStore.ts
│   ├── useMediaStore.ts
│   └── useEmergencyStore.ts
├── data/                         # Mock数据
│   ├── mockRunners.ts
│   ├── mockStations.ts
│   ├── mockTrack.ts
│   └── mockEvents.ts
├── hooks/                        # 自定义Hooks
│   ├── useAnimationLoop.ts
│   ├── useRealTimeSimulation.ts
│   └── usePathAnimation.ts
├── utils/                        # 工具函数
│   ├── trackUtils.ts
│   ├── exportExcel.ts
│   └── colorUtils.ts
├── types/                        # TypeScript类型
│   └── index.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 状态管理设计

使用Zustand分模块管理：

```
useRunnerStore
├── runners: Runner[]
├── selectedRunnerId: string | null
├── setSelectedRunner()
├── updateRunnerPosition()
├── updateRunnerVitals()
└── checkAbnormalities()

useMedicalStore
├── medicalStations: MedicalStation[]
├── alerts: MedicalAlert[]
├── createAlert()
├── dispatchRescue()
└── resolveAlert()

useSupplyStore
├── supplyStations: SupplyStation[]
├── requests: SupplyRequest[]
├── createRequest()
├── approveRequest()
├── rejectRequest()
└── dispatchDelivery()

useTrafficStore
├── controlPlans: TrafficControlPlan[]
├── activePlanId: string | null
├── activatePlan()
└── signoffPlan()

useMediaStore
├── vehicles: MediaVehicle[]
├── assignVehicle()
└── updateVehiclePosition()

useEmergencyStore
├── isEvacuationActive: boolean
├── evacuationProgress: number
├── startEvacuation()
└── endEvacuation()
```
