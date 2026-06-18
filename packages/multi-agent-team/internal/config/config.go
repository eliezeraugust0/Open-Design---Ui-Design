// Package config YAML 团队配置解析与校验
package config

import (
	"fmt"
	"os"

	"gopkg.in/yaml.v3"
)

// AgentSpec 单个 Agent 规格定义
// 对应 YAML 中 team.agents[] 节点
type AgentSpec struct {
	ID      string   `yaml:"id"`      // 团队内唯一标识（如 "designer"、"writer"）
	Name    string   `yaml:"name"`    // 人类可读名称
	Role    string   `yaml:"role"`    // 角色描述
	Type    string   `yaml:"type"`    // 运行时类型（如 "claude-code"、"codex"）
	Skills  []string `yaml:"skills"`  // 绑定的技能 ID 列表
	Designs []string `yaml:"designs"` // 绑定的设计系统 ID 列表
}

// TeamConfig 团队配置根结构
// 对应 YAML 文件顶级结构
type TeamConfig struct {
	Team Team `yaml:"team"`
}

// Team 团队定义
type Team struct {
	Name   string      `yaml:"name"`
	Mode   string      `yaml:"mode"` // 当前仅支持 "inheritance"
	Agents []AgentSpec `yaml:"agents"`
}

// Load 从 YAML 文件加载团队配置
func Load(path string) (*TeamConfig, error) {
	data, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}

	var cfg TeamConfig
	if err := yaml.Unmarshal(data, &cfg); err != nil {
		return nil, err
	}

	if err := cfg.Validate(); err != nil {
		return nil, err
	}

	return &cfg, nil
}

// Validate 校验配置合法性
func (c *TeamConfig) Validate() error {
	// 模式校验：当前仅支持 inheritance
	supportedModes := map[string]bool{"inheritance": true}
	if !supportedModes[c.Team.Mode] {
		return &ValidationError{fmt.Sprintf("unsupported mode %q — current release only supports inheritance", c.Team.Mode)}
	}
	if len(c.Team.Agents) == 0 {
		return &ValidationError{"team must have at least one agent"}
	}
	seen := make(map[string]bool)
	for _, a := range c.Team.Agents {
		if a.ID == "" {
			return &ValidationError{"agent id is required"}
		}
		if seen[a.ID] {
			return &ValidationError{"duplicate agent id: " + a.ID}
		}
		seen[a.ID] = true
		if a.Type == "" {
			return &ValidationError{"agent type is required for " + a.ID}
		}
	}
	return nil
}

// ValidationError 配置校验错误
type ValidationError struct {
	Message string
}

func (e *ValidationError) Error() string {
	return "config validation error: " + e.Message
}
