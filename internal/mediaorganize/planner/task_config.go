package planner

import (
	"encoding/json"
	"fmt"
	"strconv"
	"strings"

	"litepan/internal/mediaorganize/rules"
)

func TaskConfigFromMap(cfg map[string]any) TaskConfig {
	if cfg == nil {
		return TaskConfig{}
	}
	return TaskConfig{
		SourceParentID:       strings.TrimSpace(strMap(cfg, "source_parent_id")),
		TargetDirectoryID:    strings.TrimSpace(strMap(cfg, "target_directory_id")),
		TargetRootID:         strings.TrimSpace(strMap(cfg, "target_root_id")),
		TargetAccountID:      intMap(cfg, "target_account_id"),
		DeleteSourceTransfer: boolMap(cfg, "delete_source_after_transfer"),
		KeepOriginalName:     boolMap(cfg, "keep_original_name"),
		DirectToTarget:       rules.SettingBool(cfg["direct_to_target"], false),
		ActionType:           strings.TrimSpace(strMap(cfg, "action_type")),
		MediaType:            strings.TrimSpace(strMap(cfg, "media_type")),
		RenameMarker:         strings.TrimSpace(strMap(cfg, "rename_marker")),
		UseTMDB:              rules.SettingBool(cfg["use_tmdb"], false),
		OverwriteExisting:    rules.SettingBool(cfg["overwrite_existing"], false),
		Recursive:            rules.SettingBool(cfg["recursive"], false),
		SeasonFolderTemplate: strings.TrimSpace(strMap(cfg, "season_folder_template")),
		FileExtensions:       strings.TrimSpace(strMap(cfg, "file_extensions")),
		MetadataExtensions:   strings.TrimSpace(strMap(cfg, "metadata_extensions")),
	}
}

func strMap(m map[string]any, key string) string {
	v, ok := m[key]
	if !ok || v == nil {
		return ""
	}
	switch x := v.(type) {
	case string:
		return x
	default:
		return strings.TrimSpace(fmt.Sprint(v))
	}
}

func intMap(m map[string]any, key string) int64 {
	v, ok := m[key]
	if !ok || v == nil {
		return 0
	}
	switch x := v.(type) {
	case int:
		return int64(x)
	case int64:
		return x
	case float64:
		return int64(x)
	case json.Number:
		n, err := x.Int64()
		if err != nil {
			return 0
		}
		return n
	default:
		n, err := strconv.ParseInt(strings.TrimSpace(fmt.Sprint(v)), 10, 64)
		if err != nil || n < 0 {
			return 0
		}
		return n
	}
}

func boolMap(m map[string]any, key string) bool {
	return rules.SettingBool(m[key], false)
}
