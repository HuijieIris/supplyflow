<div align="center">

# SupplyFlow

**智慧供应链设备运维协作平台**

面向多园区仓储团队的设备台账、盘点上报与运维月报工作台。

[![Vue 3](https://img.shields.io/badge/Vue-3-42B883?style=flat-square)](#技术栈)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-2.7-6DB33F?style=flat-square)](#技术栈)
[![SQLite](https://img.shields.io/badge/SQLite-Local-003B57?style=flat-square)](#技术栈)
[![DeepSeek](https://img.shields.io/badge/Agent-DeepSeek-2563EB?style=flat-square)](#agent-如何协作)

[它解决什么问题](#它解决什么问题) · [界面一览](#界面一览) · [本地运行](#本地运行)

</div>

![SupplyFlow 设备运维总览，展示设备统计、园区月报表单和业务助手](project/files/supplyflow/overview.png)

## 它解决什么问题

月底做设备月报时，各园区可能各有一张表，表头不同，上报进度也不同。总部既要追缺报，又要核对停机数和维修进度。平时查一台设备，还得在台账、盘点表和维修计划之间来回找。

SupplyFlow 把这两类工作放进同一个工作台。园区人员导入盘点表并确认映射，总部查看上报进度和汇总结果。查设备或跟进维修时，可以直接用筛选器，也可以用自然语言交给业务助手。

| 日常问题 | SupplyFlow 的处理方式 |
| --- | --- |
| 各园区的 Excel／CSV 表头不同 | 先预检并确认字段映射，保留原始文件和确认后的盘点快照 |
| 部分园区没交盘点表 | 月报列出已覆盖和待补充的园区，补报后可重试未完成的园区 |
| 汇总数字需要核对来源 | 从报告查看各园区的来源记录、资产变化和检维修明细，确认版本后导出 CSV |
| 设备状态和维修进度不好找 | 按授权园区、状态和作业区域筛选设备，查看档案与检维修计划 |
| 对话发起的业务变更需要留痕 | 助手展示变更内容，人员确认后保存，并回读处理结果 |

### 两条可体验的流程

1. **多园区月报。** 选择月份、园区和模板，发起汇总。用随仓库提供的合成样例演示缺字段、修正上报和单园区重试，再确认报告并导出。
2. **资产查询与盘点。** 在台账搜索展示编号 `GZ-AGV-001`，打开设备详情核对区域和状态。上传盘点文件，预检字段并确认保存快照。

## 界面一览

| 登录与演示身份 | 园区资产台账 |
| --- | --- |
| ![登录页，左侧为智慧物流园区插画，右侧为演示身份与登录表单](project/files/supplyflow/login.png) | ![资产台账，按园区、状态和区域查看设备记录](project/files/supplyflow/assets.png) |
| 选择总部、园区资产员或维修员进入对应的授权范围。 | 查看设备展示编号、作业区域、运行状态和档案来源。 |

### 业务助手

快捷任务覆盖停机设备、检维修计划、设备保养、维修记录、园区上报和运维月报。运行后的结果和工具记录在对话中展示。

![SupplyFlow 业务助手欢迎页，显示六个常用任务和输入框](project/files/supplyflow/assistant.png)

## Agent 如何协作

```mermaid
flowchart LR
  A["总部选择月份与园区"] --> B["主 Agent 发起归集"]
  B --> C["园区任务读取盘点快照和计划"]
  C --> D["汇总统计、缺项与来源"]
  D --> E["人员确认并导出 CSV"]
  D --> F["缺报园区补交资料"]
  F --> G["重试未完成园区"]
  G --> C
```

Agent 通过现有业务工具读取权限范围内的数据。月报任务会显示各园区状态与来源。维修计划等变更进入人工确认环节，确认后由后端保存。

## 本地运行

准备 **JDK 17、Maven 3.9+、Node.js 18+ 和 npm**。在 macOS 或 Linux 上，从项目根目录运行：

```bash
./start-demo.command
```

打开 [本地工作台](http://127.0.0.1:5173/)，用演示账号 `admin` 和密码 `Demo@2026` 登录。启动器会创建本地 SQLite 数据库和模型配置样例。

资产查询和盘点可以直接体验。要运行 AI 对话和 Agent 月报，在本地 `project/local/deepseek.env` 配置有效的 `DEEPSEEK_API_KEY`，再按手册检查模型配置状态。具体启动方式、角色账号和十分钟演示流程见 [QUICKSTART.md](QUICKSTART.md)。

## 技术栈

| 层级 | 技术与目录 |
| --- | --- |
| 前端 | Vue 3、Vite、Lucide，位于 [wms_system_frontend](wms_system_frontend) |
| 后端 | Java、Spring Boot，位于 [wms_system_javabackend](wms_system_javabackend) |
| 数据 | SQLite、内置合成种子数据、[盘点样例](project/files/releases/V1.0.0/fixtures) |
| 模型与协作 | DeepSeek API、主 Agent 与园区任务、工具记录与人工确认 |

SupplyFlow 是基于 [WMS-Agent 项目](https://github.com/caliwon2077/WMS-Agent) 的场景化演示。当前演示使用合成数据，月报流程覆盖三个预设园区。界面截图来自本地运行。版本说明和历史记录见 [发布文档](project/files/releases/V1.0.0/RELEASE_NOTES.md) 与 [CHANGELOG.md](CHANGELOG.md)。
