// Package scheduler 多 Agent 任务调度器
// 支持并行、串行、遗传、继承、混合五种调度模式
package scheduler

import (
	"github.com/nexu-io/open-design/packages/multi-agent-team/internal/agent"
	"github.com/nexu-io/open-design/packages/multi-agent-team/pkg/protocol"
)

// Task 调度任务定义
type Task struct {
	ID           string                 `json:"id"`
	Prompt       string                 `json:"prompt"`
	AssignedTo   string                 `json:"assigned_to,omitempty"`
	Dependencies []string               `json:"dependencies,omitempty"`
	Timeout      int                    `json:"timeout"` // 秒
	Context      *agent.ContextSnapshot `json:"-"`
}

// TaskResult 任务执行结果
type TaskResult struct {
	TaskID    string               `json:"task_id"`
	AgentID   string               `json:"agent_id"`
	Success   bool                 `json:"success"`
	Artifacts []*protocol.Artifact `json:"artifacts,omitempty"`
	Error     string               `json:"error,omitempty"`
	Metrics   agent.TaskMetrics    `json:"metrics"`
}

// ExecutionPlan 执行计划
type ExecutionPlan struct {
	Tasks []Task `json:"tasks"`
}
