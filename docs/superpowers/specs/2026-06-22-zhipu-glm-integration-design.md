# 智谱 GLM 模型接入设计文档

**日期：** 2026-06-22  
**作者：** AI Assistant  
**状态：** 待审阅

---

## 概述

本文档描述通过 Docker Compose 部署 new-api 项目，并接入智谱 GLM v4 API 进行功能验证的完整方案。

**目标：** 使用用户自己的智谱 API Key，通过 new-api 网关调用 GLM 模型，验证渠道功能正常工作。

---

## 背景

### 现有实现

new-api 项目已包含智谱渠道支持：

- **智谱 v3** (`relay/channel/zhipu/`)：支持旧版 ChatGLM 模型（v3 API）
- **智谱 v4** (`relay/channel/zhipu_4v/`)：支持现代 GLM 模型（v4 API，OpenAI 兼容格式）

用户购买了智谱 GLM-4/GLM-5 系列套餐，属于 v4 API。

### 用户需求

1. 在本地通过 Docker 部署 new-api
2. 配置智谱 v4 渠道
3. 使用自己的 API Key 测试调用
4. 验证计费和日志功能

---

## 架构设计

### 服务拓扑

```
┌─────────────────────────────────────────────┐
│         Docker Compose Network              │
│                                             │
│  ┌──────────────┐                          │
│  │   new-api    │                          │
│  │  (端口 3000) │                          │
│  │              │                          │
│  │  - Web UI    │                          │
│  │  - API 网关  │                          │
│  │  - 渠道管理  │                          │
│  └──────┬───────┘                          │
│         │                                   │
│         ├─────→ ┌──────────────┐           │
│         │       │ PostgreSQL   │           │
│         │       │ (端口 5432)  │           │
│         │       │              │           │
│         │       │ - 用户数据   │           │
│         │       │ - 渠道配置   │           │
│         │       │ - 使用日志   │           │
│         │       └──────────────┘           │
│         │                                   │
│         └─────→ ┌──────────────┐           │
│                 │    Redis     │           │
│                 │ (端口 6379)  │           │
│                 │              │           │
│                 │ - 会话缓存   │           │
│                 │ - 限流计数   │           │
│                 └──────────────┘           │
│                                             │
└─────────────────────────────────────────────┘
            ↓
  客户端访问 http://localhost:3000
            ↓
  调用智谱 API: https://open.bigmodel.cn
```

### 智谱 v4 渠道

**渠道标识：**
- 类型：`ChannelTypeZhipu_v4 = 26`
- 名称：`zhipu_4v`
- 适配器：`relay/channel/zhipu_4v/adaptor.go`

**支持的模型：**
```go
[]string{
    "glm-4", "glm-4v", "glm-3-turbo", 
    "glm-4-alltools", "glm-4-plus", "glm-4-0520",
    "glm-4-air", "glm-4-airx", "glm-4-long", 
    "glm-4-flash", "glm-4v-plus",
    "glm-4.6", "glm-4.6v", "glm-4.7", "glm-4.7-flash",
    "glm-5",
}
```

**API 端点：**
- Base URL: `https://open.bigmodel.cn`
- Chat Completions: `/api/paas/v4/chat/completions`
- Embeddings: `/api/paas/v4/embeddings`
- Images: `/api/paas/v4/images/generations`

**特殊支持：**
- Claude 兼容格式：`/api/anthropic/v1/messages`
- Coding Plan 特殊端点（glm-coding-plan 等）

---

## 数据流设计

### 请求处理流程

```
1. 客户端发送请求
   POST http://localhost:3000/v1/chat/completions
   Authorization: Bearer sk-{new-api令牌}
   Body: OpenAI 格式 JSON
   
   ↓

2. new-api 接收并验证
   - 验证令牌有效性
   - 检查用户余额
   - 解析请求体
   
   ↓

3. 渠道路由
   - 根据 model 字段识别渠道类型
   - 选择 zhipu_4v 适配器
   - 加载渠道配置（API Key、Base URL）
   
   ↓

4. 请求转换
   adaptor.ConvertOpenAIRequest()
   - OpenAI 格式 → 智谱 v4 格式
   - TopP >= 1 → 0.99（智谱限制）
   - 添加智谱特定参数
   
   ↓

5. 调用上游 API
   adaptor.DoRequest()
   - 设置 Authorization: Bearer {智谱API Key}
   - POST https://open.bigmodel.cn/api/paas/v4/chat/completions
   
   ↓

6. 响应处理
   adaptor.DoResponse()
   - 解析智谱响应（OpenAI 兼容）
   - 提取 token 使用量
   - 计算费用
   
   ↓

7. 返回客户端 + 记录
   - 返回 OpenAI 格式响应
   - 扣减用户余额
   - 记录使用日志到数据库
```

### 计费逻辑

**Token 计数：**
```go
usage := {
    prompt_tokens:     智谱响应.usage.prompt_tokens,
    completion_tokens: 智谱响应.usage.completion_tokens,
    total_tokens:      prompt_tokens + completion_tokens
}
```

**费用计算：**
```
费用 = (prompt_tokens × prompt_price + completion_tokens × completion_price) 
      × 模型倍率 × 分组倍率
```

**余额更新：**
```
用户余额 -= 费用
渠道已用额度 += 费用
```

---

## 部署流程

### 前置要求

**系统环境：**
- Windows 10/11 Pro（需要 Hyper-V 或 WSL2 支持）
- 至少 4GB 可用内存
- 至少 5GB 可用磁盘空间

**软件要求：**
- Docker Desktop for Windows
- Git（已安装）

### 步骤 1：安装 Docker Desktop（10-15 分钟）

1. **下载安装包**
   ```
   https://www.docker.com/products/docker-desktop
   ```

2. **安装 WSL2**（如果未安装）
   ```powershell
   wsl --install
   ```
   重启计算机。

3. **安装 Docker Desktop**
   - 双击安装包，按提示操作
   - 勾选 "Use WSL 2 instead of Hyper-V"
   - 安装完成后启动 Docker Desktop

4. **验证安装**
   ```bash
   docker --version
   docker-compose --version
   ```

### 步骤 2：配置密码（2 分钟）

修改 `docker-compose.yml` 中的默认密码：

```yaml
# 第 29 行 - PostgreSQL 连接串
- SQL_DSN=postgresql://root:your_strong_password@postgres:5432/new-api

# 第 31 行 - Redis 连接串
- REDIS_CONN_STRING=redis://:your_redis_password@redis:6379

# 第 60 行 - Redis 密码
command: ["redis-server", "--requirepass", "your_redis_password"]

# 第 70 行 - PostgreSQL 密码
POSTGRES_PASSWORD: your_strong_password
```

**为什么要修改：** 默认密码 `123456` 不安全，虽然是本地测试，但养成好习惯。

### 步骤 3：启动服务（5 分钟）

```bash
cd /c/Users/Administrator/desktop/workspace/new-api
docker-compose up -d
```

**预期输出：**
```
Creating network "new-api_new-api-network" ... done
Creating volume "new-api_pg_data" ... done
Creating redis ... done
Creating postgres ... done
Creating new-api ... done
```

**检查状态：**
```bash
docker-compose ps
```

应该看到 3 个容器状态均为 `Up`。

**等待初始化：**
首次启动需要等待数据库初始化（约 30-60 秒），可以查看日志：
```bash
docker-compose logs -f new-api
```

看到 `Server started on port 3000` 表示启动成功。

### 步骤 4：初始化管理后台（3 分钟）

1. **访问 Web UI**
   ```
   http://localhost:3000
   ```

2. **首次登录**
   - 用户名：`root`
   - 密码：`123456`

3. **修改密码**
   - 右上角头像 → "个人设置"
   - 修改密码为强密码

4. **查看系统状态**
   - 导航至"系统设置" → "状态"
   - 确认数据库和 Redis 连接正常

### 步骤 5：添加智谱渠道（2 分钟）

1. **进入渠道管理**
   - 左侧菜单 → "渠道" → "渠道管理"

2. **添加新渠道**
   - 点击"创建渠道"按钮

3. **填写配置**
   ```
   渠道类型：     zhipu_4v
   渠道名称：     我的智谱渠道
   Base URL：     https://open.bigmodel.cn（默认，可不填）
   API Key：      你的智谱 API Key
   模型：         glm-4-flash（或其他你有权限的模型）
   优先级：       1
   权重：         1
   状态：         启用
   ```

4. **测试连接**
   - 保存后，点击"测试"按钮
   - 应该显示"测试成功"

5. **记录渠道 ID**
   - 保存后在列表中可以看到渠道 ID（如 `#1`）

### 步骤 6：创建测试令牌（1 分钟）

1. **进入令牌管理**
   - 左侧菜单 → "令牌" → "令牌管理"

2. **创建令牌**
   - 点击"创建令牌"
   - 名称：`测试令牌`
   - 额度：`无限制`（或设置具体额度）
   - 可用模型：选择 `glm-4-flash`（或留空表示全部）

3. **复制令牌**
   - 保存后复制令牌值（格式：`sk-xxxxxx`）
   - **重要：** 令牌只显示一次，请妥善保存

### 步骤 7：测试 API 调用（5 分钟）

**使用 curl 测试：**

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-你的new-api令牌" \
  -d '{
    "model": "glm-4-flash",
    "messages": [
      {
        "role": "user",
        "content": "你好，请用一句话介绍智谱AI"
      }
    ],
    "stream": false
  }'
```

**预期响应：**
```json
{
  "id": "chat-xxxxxx",
  "object": "chat.completion",
  "created": 1719043200,
  "model": "glm-4-flash",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "智谱AI是一家专注于大模型与认知智能技术研发的人工智能公司。"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 15,
    "completion_tokens": 28,
    "total_tokens": 43
  }
}
```

**使用 Python 测试：**

```python
import requests

url = "http://localhost:3000/v1/chat/completions"
headers = {
    "Content-Type": "application/json",
    "Authorization": "Bearer sk-你的new-api令牌"
}
data = {
    "model": "glm-4-flash",
    "messages": [
        {"role": "user", "content": "你好，请用一句话介绍智谱AI"}
    ],
    "stream": False
}

response = requests.post(url, json=data, headers=headers)
print(response.json())
```

**验证流式响应：**

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer sk-你的new-api令牌" \
  -d '{
    "model": "glm-4-flash",
    "messages": [{"role": "user", "content": "讲个笑话"}],
    "stream": true
  }'
```

应该看到 SSE 格式的流式输出：
```
data: {"id":"chat-xxx","choices":[{"delta":{"content":"从"}}]}

data: {"id":"chat-xxx","choices":[{"delta":{"content":"前"}}]}

...

data: [DONE]
```

### 步骤 8：验证后台数据（2 分钟）

1. **查看使用记录**
   - 左侧菜单 → "日志" → "使用记录"
   - 应该能看到刚才的调用记录
   - 检查 token 数量和费用

2. **查看渠道统计**
   - 左侧菜单 → "渠道" → "渠道管理"
   - 点击刚才创建的渠道查看详情
   - 检查调用次数和消耗

3. **检查用户余额**
   - 右上角头像 → "个人设置"
   - 查看余额变化（如果设置了余额限制）

---

## 错误处理

### 常见问题排查

| 问题现象 | 可能原因 | 解决方案 |
|---------|---------|---------|
| `docker-compose` 命令不存在 | Docker Desktop 未安装或未启动 | 安装 Docker Desktop 并启动 |
| 端口 3000 被占用 | 其他程序占用端口 | 修改 `docker-compose.yml` 中的端口映射为 `3001:3000` |
| 容器启动失败（postgres） | WSL2 内存不足 | 增加 WSL2 内存限制（`.wslconfig`） |
| Web UI 无法访问 | new-api 容器未就绪 | 等待 1-2 分钟，查看日志：`docker-compose logs new-api` |
| 数据库连接失败 | PostgreSQL 未初始化完成 | 等待 30 秒后刷新页面 |
| API Key 无效 | 智谱 Key 错误或过期 | 检查 Key 格式（64 字符十六进制）和有效期 |
| 模型不支持 | 模型名称错误 | 使用 `glm-4-flash` 等支持的模型名 |
| 返回 401 错误 | new-api 令牌错误 | 检查 `Authorization` header 格式 |
| 返回 429 错误 | 智谱 API 限流 | 降低请求频率或升级智谱套餐 |
| 余额不足 | 用户额度为 0 | 管理后台充值：用户管理 → 编辑用户 → 设置余额 |
| 渠道测试失败 | 网络问题或 API Key 无效 | 检查网络连接和 API Key |

### 日志查看

**查看所有服务日志：**
```bash
docker-compose logs -f
```

**只查看 new-api 日志：**
```bash
docker-compose logs -f new-api
```

**查看最近 100 行：**
```bash
docker-compose logs --tail=100 new-api
```

**导出日志到文件：**
```bash
docker-compose logs new-api > new-api.log
```

### 重启服务

**重启所有服务：**
```bash
docker-compose restart
```

**只重启 new-api：**
```bash
docker-compose restart new-api
```

**完全重建：**
```bash
docker-compose down
docker-compose up -d --build
```

---

## 验证清单

测试通过需要满足以下条件：

- [ ] Docker Desktop 安装成功，版本 >= 20.10
- [ ] `docker-compose ps` 显示 3 个容器状态为 `Up`
- [ ] 访问 http://localhost:3000 能看到登录页
- [ ] 使用 `root/123456` 能成功登录
- [ ] 智谱渠道添加成功，状态为"启用"
- [ ] 渠道测试通过（点击"测试"按钮显示成功）
- [ ] 测试令牌创建成功
- [ ] curl 调用返回 200 状态码和正确的 JSON 响应
- [ ] 响应包含智谱的回复内容（`choices[0].message.content` 有值）
- [ ] 响应包含 token 使用统计（`usage` 字段存在）
- [ ] 后台"使用记录"中能看到调用日志
- [ ] 日志中 token 数量与响应一致
- [ ] 渠道统计中调用次数 +1
- [ ] 如果设置了余额限制，用户余额正确扣减

---

## 数据持久化

### 数据存储位置

```
workspace/new-api/
├── data/                    # new-api 数据目录（挂载到容器 /data）
│   ├── cache/              # 缓存文件
│   └── uploads/            # 上传文件
├── logs/                    # 应用日志（挂载到容器 /app/logs）
│   ├── error.log           # 错误日志
│   └── access.log          # 访问日志
└── Docker 卷:
    └── new-api_pg_data     # PostgreSQL 数据（Docker 管理）
```

### 数据备份

**备份 PostgreSQL 数据：**
```bash
docker-compose exec postgres pg_dump -U root new-api > backup.sql
```

**恢复数据：**
```bash
docker-compose exec -T postgres psql -U root new-api < backup.sql
```

**导出 Docker 卷：**
```bash
docker run --rm -v new-api_pg_data:/data -v $(pwd):/backup alpine tar czf /backup/pg_data_backup.tar.gz /data
```

### 清理数据

**删除所有数据（危险操作）：**
```bash
docker-compose down -v  # -v 参数会删除卷
```

**只删除容器，保留数据：**
```bash
docker-compose down
```

---

## 性能考虑

### 资源配置

**默认资源分配：**
- new-api: 无限制（根据负载动态分配）
- PostgreSQL: 无限制
- Redis: 无限制

**建议生产配置：**
```yaml
services:
  new-api:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### 并发处理

**智谱 v4 适配器特性：**
- 支持流式和非流式响应
- 支持并发请求（Go 协程处理）
- 自动重试机制（可配置）

**限流建议：**
- 用户级限流：在令牌配置中设置 RPM/TPM
- 渠道级限流：在渠道配置中设置并发数

---

## 安全考虑

### 认证和授权

1. **立即修改默认密码**
   - root 账户密码
   - PostgreSQL 密码
   - Redis 密码

2. **令牌管理**
   - 为不同用途创建不同令牌
   - 设置合理的额度限制
   - 定期轮换令牌

3. **API Key 保护**
   - 智谱 API Key 存储在数据库中（加密存储）
   - 不要在日志中打印 API Key
   - 定期检查 API Key 使用情况

### 网络安全

**本地测试：**
- 只监听 `localhost:3000`
- 不暴露到公网

**生产部署（如需要）：**
- 配置 HTTPS（使用 Nginx/Caddy 反向代理）
- 配置防火墙规则
- 使用环境变量管理敏感信息

---

## 扩展配置

### 添加更多模型

如果智谱发布新模型，更新模型列表：

```go
// relay/channel/zhipu_4v/constants.go
var ModelList = []string{
    // ... 现有模型
    "glm-6",  // 新模型
}
```

### 配置模型价格

在管理后台"模型定价"中设置：
- Prompt token 价格（元/百万 token）
- Completion token 价格（元/百万 token）

### 配置分组倍率

为不同用户组设置不同的价格倍率：
- 用户管理 → 分组管理 → 编辑分组
- 设置倍率（如 1.5 表示价格为默认的 1.5 倍）

---

## 后续步骤

测试验证完成后，可以考虑：

1. **添加更多渠道**
   - OpenAI、Claude、Gemini 等
   - 配置渠道优先级和负载均衡

2. **用户管理**
   - 创建普通用户账户
   - 为用户分配额度
   - 配置用户分组

3. **监控和告警**
   - 配置日志导出
   - 设置余额告警
   - 监控渠道可用性

4. **生产部署**（如需要）
   - 配置域名和 HTTPS
   - 优化数据库性能
   - 设置自动备份

---

## 参考资源

**项目文档：**
- new-api GitHub: https://github.com/Calcium-Ion/new-api
- 项目 README: `/c/Users/Administrator/desktop/workspace/new-api/README.md`

**智谱 AI 文档：**
- 官网: https://www.zhipuai.cn
- API 文档: https://open.bigmodel.cn/dev/api
- 控制台: https://open.bigmodel.cn/usercenter/apikeys

**Docker 文档：**
- Docker Desktop: https://docs.docker.com/desktop/
- Docker Compose: https://docs.docker.com/compose/

---

## 附录

### 智谱 API Key 格式

```
格式：64 字符十六进制字符串
示例：1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef
```

### 支持的模型详情

| 模型名称 | 类型 | 上下文长度 | 特性 |
|---------|------|-----------|------|
| glm-4-flash | 对话 | 128K | 快速响应，成本低 |
| glm-4 | 对话 | 128K | 通用模型 |
| glm-4-plus | 对话 | 128K | 高级模型，性能更强 |
| glm-4v | 多模态 | 8K | 支持图像输入 |
| glm-5 | 对话 | 128K | 最新旗舰模型 |
| glm-4-air | 对话 | 128K | 轻量级模型 |
| glm-4-long | 对话 | 1M | 超长上下文 |

### docker-compose.yml 完整配置示例

```yaml
version: '3.4'

services:
  new-api:
    image: calciumion/new-api:latest
    container_name: new-api
    restart: always
    command: --log-dir /app/logs
    ports:
      - "3000:3000"
    volumes:
      - ./data:/data
      - ./logs:/app/logs
    environment:
      - SQL_DSN=postgresql://root:your_strong_password@postgres:5432/new-api
      - REDIS_CONN_STRING=redis://:your_redis_password@redis:6379
      - TZ=Asia/Shanghai
      - ERROR_LOG_ENABLED=true
      - BATCH_UPDATE_ENABLED=true
      - NODE_NAME=new-api-node-1
    depends_on:
      - redis
      - postgres
    networks:
      - new-api-network

  redis:
    image: redis:latest
    container_name: redis
    restart: always
    command: ["redis-server", "--requirepass", "your_redis_password"]
    networks:
      - new-api-network

  postgres:
    image: postgres:15
    container_name: postgres
    restart: always
    environment:
      POSTGRES_USER: root
      POSTGRES_PASSWORD: your_strong_password
      POSTGRES_DB: new-api
    volumes:
      - pg_data:/var/lib/postgresql/data
    networks:
      - new-api-network

volumes:
  pg_data:

networks:
  new-api-network:
    driver: bridge
```
