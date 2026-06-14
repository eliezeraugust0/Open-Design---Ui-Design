// Package protocol 多 Agent 团队协作核心类型定义
package protocol

import "time"

// TeamMode 团队协作模式
type TeamMode string

const (
	ModeParallel    TeamMode = "parallel"
	ModeSerial      TeamMode = "serial"
	ModeGenetic     TeamMode = "genetic"
	ModeInheritance TeamMode = "inheritance"
	ModeHybrid      TeamMode = "hybrid"
)

// AgentStatus Agent 运行时状态
type AgentStatus string

const (
	AgentIdle  AgentStatus = "idle"
	AgentBusy  AgentStatus = "busy"
	AgentError AgentStatus = "error"
)

// ArtifactType 工件类型
type ArtifactType string

const (
	ArtifactDesign ArtifactType = "design"
	ArtifactCopy   ArtifactType = "copy"
	ArtifactCode   ArtifactType = "code"
)

// MessageType 消息类型
type MessageType string

const (
	MsgTaskAssign    MessageType = "task_assign"
	MsgTaskComplete  MessageType = "task_complete"
	MsgContextSync   MessageType = "context_sync"
	MsgStatusReport  MessageType = "status_report"
)

// Artifact 工件（Agent 产出物）
type Artifact struct {
	ID        string            `json:"id"`
	Name      string            `json:"name"`
	Type      ArtifactType      `json:"type"`
	Path      string            `json:"path"`
	Size      int64             `json:"size"`
	Producer  string            `json:"producer"`
	CreatedAt time.Time         `json:"created_at"`
	Metadata  map[string]string `json:"metadata,omitempty"`
}

// AgentCapability Agent 能力描述
type AgentCapability struct {
	Name        string   `json:"name"`
	Skills      []string `json:"skills,omitempty"`
	Designs     []string `json:"designs,omitempty"`
	MaxParallel int      `json:"max_parallel"`
}

// AgentRuntime Agent 运行时信息
type AgentRuntime struct {
	ID          string           `json:"id"`
	Status      AgentStatus      `json:"status"`
	CurrentTask string           `json:"current_task,omitempty"`
	LastSeen    time.Time        `json:"last_seen"`
	Capability  AgentCapability  `json:"capability"`
}

// Message 发布订阅通信总线消息
type Message struct {
	Type      MessageType       `json:"type"`
	FromAgent string            `json:"from_agent"`
	ToAgent   string            `json:"to_agent,omitempty"`
	Payload   any               `json:"payload"`
	Metadata  map[string]string `json:"metadata,omitempty"`
}
