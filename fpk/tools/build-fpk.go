//go:build ignore

// build-fpk 交叉编译 LitePan 并打包为 fnOS .fpk。
//
// 用法：
//
//	go run fpk/tools/build-fpk.go -arch x86
//	go run fpk/tools/build-fpk.go -arch arm -version 0.6.0-beta
//
// 产物：fpk/dist/LitePan-<arch>.fpk
//
// 步骤：清理 fpk/build/<arch> → 复制 fpk/src → 改写 manifest 的 platform/version
// → CGO_ENABLED=0 交叉编译 linux/<goarch> → 调用 fnpack build 出包。
package main

import (
	"bytes"
	"flag"
	"fmt"
	"io"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
)

func main() {
	arch := flag.String("arch", "x86", "目标架构: x86 | arm")
	version := flag.String("version", "", "覆盖 manifest 的版本号（如 0.5.8-beta），留空则沿用 manifest")
	fnpack := flag.String("fnpack", "fnpack", "fnpack 可执行文件路径")
	dist := flag.String("dist", filepath.Join("fpk", "dist"), "fpk 输出目录")
	skipBuild := flag.Bool("skip-build", false, "跳过 go build（复用已有二进制，仅重新打包）")
	flag.Parse()

	goarch, err := goArch(*arch)
	if err != nil {
		fail(err.Error())
	}

	stage := filepath.Join("fpk", "build", *arch)
	if err := os.RemoveAll(stage); err != nil {
		fail("清理暂存目录失败: %v", err)
	}
	if err := copyTree(filepath.Join("fpk", "src"), stage); err != nil {
		fail("复制 fpk 源目录失败: %v", err)
	}
	if err := rewriteManifest(filepath.Join(stage, "manifest"), *arch, *version); err != nil {
		fail("改写 manifest 失败: %v", err)
	}

	if !*skipBuild {
		if err := buildBinary(stage, goarch); err != nil {
			fail("编译失败: %v", err)
		}
	}
	if st, err := os.Stat(filepath.Join(stage, "app", "litepan")); err != nil || st.IsDir() {
		fail("暂存目录缺少 app/litepan，无法打包（去掉 -skip-build 重新编译）")
	}

	if err := os.MkdirAll(*dist, 0o755); err != nil {
		fail("创建输出目录失败: %v", err)
	}
	absDist, _ := filepath.Abs(*dist)
	cmd := exec.Command(*fnpack, "build", "--directory", mustAbs(stage))
	cmd.Dir = absDist
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		fail("fnpack 打包失败: %v", err)
	}

	produced := filepath.Join(absDist, "LitePan.fpk")
	final := filepath.Join(absDist, fmt.Sprintf("LitePan-%s.fpk", *arch))
	if _, err := os.Stat(produced); err != nil {
		fail("未找到打包产物 LitePan.fpk")
	}
	_ = os.Remove(final)
	if err := os.Rename(produced, final); err != nil {
		fail("重命名产物失败: %v", err)
	}
	fmt.Printf("\nfpk 已生成: %s\n", final)
}

func goArch(arch string) (string, error) {
	switch arch {
	case "x86":
		return "amd64", nil
	case "arm":
		return "arm64", nil
	default:
		return "", fmt.Errorf("不支持的架构 %q（可选 x86 / arm）", arch)
	}
}

func mustAbs(p string) string {
	abs, err := filepath.Abs(p)
	if err != nil {
		return p
	}
	return abs
}

func fail(format string, args ...any) {
	fmt.Fprintln(os.Stderr, "错误:", fmt.Sprintf(format, args...))
	os.Exit(1)
}

// copyTree 递归复制目录；cmd/ 下的脚本补可执行位。
func copyTree(src, dst string) error {
	return filepath.WalkDir(src, func(path string, d os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel(src, path)
		if err != nil {
			return err
		}
		target := filepath.Join(dst, rel)
		if d.IsDir() {
			return os.MkdirAll(target, 0o755)
		}
		// 暂存目录里不应出现旧二进制
		if rel == filepath.Join("app", "litepan") {
			return nil
		}
		return copyFile(path, target, fileModeFor(rel))
	})
}

func fileModeFor(rel string) os.FileMode {
	slash := filepath.ToSlash(rel)
	if strings.HasPrefix(slash, "cmd/") {
		return 0o755
	}
	return 0o644
}

func copyFile(src, dst string, mode os.FileMode) error {
	in, err := os.Open(src)
	if err != nil {
		return err
	}
	defer in.Close()
	out, err := os.OpenFile(dst, os.O_CREATE|os.O_WRONLY|os.O_TRUNC, mode)
	if err != nil {
		return err
	}
	if _, err := io.Copy(out, in); err != nil {
		out.Close()
		return err
	}
	if err := out.Close(); err != nil {
		return err
	}
	return os.Chmod(dst, mode)
}

// rewriteManifest 覆盖 platform 与（可选）version 两个键，其余行原样保留。
func rewriteManifest(path, platform, version string) error {
	raw, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	lines := bytes.Split(raw, []byte("\n"))
	for i, line := range lines {
		s := string(line)
		trimmed := strings.TrimSpace(s)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}
		idx := strings.Index(s, "=")
		if idx < 0 {
			continue
		}
		key := strings.TrimSpace(s[:idx])
		switch key {
		case "platform":
			lines[i] = []byte(fmt.Sprintf("%-21s = %s", key, platform))
		case "version":
			if version != "" {
				lines[i] = []byte(fmt.Sprintf("%-21s = %s", key, version))
			}
		}
	}
	return os.WriteFile(path, bytes.Join(lines, []byte("\n")), 0o644)
}

func buildBinary(stage, goarch string) error {
	out := filepath.Join(stage, "app", "litepan")
	args := []string{
		"build",
		"-tags", "fuse",
		"-trimpath",
		"-ldflags", "-s -w",
		"-o", out,
		"./cmd/litepan",
	}
	cmd := exec.Command("go", args...)
	cmd.Env = append(os.Environ(),
		"GOWORK=off",
		"CGO_ENABLED=0",
		"GOOS=linux",
		"GOARCH="+goarch,
	)
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	fmt.Printf("go build GOOS=linux GOARCH=%s -tags fuse → %s\n", goarch, out)
	return cmd.Run()
}
