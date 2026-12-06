//go:build ignore

// gen-icons 从 docs/pictures/banner.png 提取 LitePan 的图形标记，
// 合成 fnOS 应用图标（品牌蓝渐变圆角方块 + 白色标记）。
//
// 用法：go run fpk/tools/gen-icons.go -src docs/pictures/banner.png -out fpk/src
// 输出：ICON.PNG(64)、ICON_256.PNG(256)、app/ui/images/icon_64.png、icon_256.png
package main

import (
	"flag"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"math"
	"os"
	"path/filepath"
)

// banner 中标记的包围盒（原生像素，由扫描确定）
var markBox = image.Rect(87, 85, 155, 158) // 68x73

func main() {
	src := flag.String("src", "docs/pictures/banner.png", "banner 源图")
	out := flag.String("out", "fpk/src", "fpk 源目录根")
	flag.Parse()

	banner, err := loadPNG(*src)
	if err != nil {
		fail("读取 banner 失败: %v", err)
	}

	// 先在高分辨率画布渲染，再降采样，保证 64px 下边缘干净
	tile512 := renderTile(banner, markBox, 512)
	tile := downscale(tile512, 256)

	icon256 := filepath.Join(*out, "ICON_256.PNG")
	icon64 := filepath.Join(*out, "ICON.PNG")
	uiDir := filepath.Join(*out, "app", "ui", "images")
	for _, p := range []string{icon256, icon64, filepath.Join(uiDir, "icon_256.png"), filepath.Join(uiDir, "icon_64.png")} {
		if err := os.MkdirAll(filepath.Dir(p), 0o755); err != nil {
			fail("创建目录失败: %v", err)
		}
	}
	if err := savePNG(icon256, tile); err != nil {
		fail("写入 256 图标失败: %v", err)
	}
	if err := savePNG(filepath.Join(uiDir, "icon_256.png"), tile); err != nil {
		fail("写入入口 256 图标失败: %v", err)
	}
	small := downscale(tile512, 64)
	if err := savePNG(icon64, small); err != nil {
		fail("写入 64 图标失败: %v", err)
	}
	if err := savePNG(filepath.Join(uiDir, "icon_64.png"), small); err != nil {
		fail("写入入口 64 图标失败: %v", err)
	}
	fmt.Println("icons generated:", icon64, icon256)
}

func fail(format string, args ...any) {
	fmt.Fprintf(os.Stderr, format+"\n", args...)
	os.Exit(1)
}

func loadPNG(path string) (image.Image, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	return png.Decode(f)
}

func savePNG(path string, img image.Image) error {
	f, err := os.Create(path)
	if err != nil {
		return err
	}
	defer f.Close()
	return png.Encode(f, img)
}

// renderTile 在 size×size 画布上绘制圆角渐变方块，并把 banner 中的白色标记
// 按 alpha 蒙版缩放居中贴入。
func renderTile(banner image.Image, box image.Rectangle, size int) *image.NRGBA {
	dst := image.NewNRGBA(image.Rect(0, 0, size, size))

	bw, bh := box.Dx(), box.Dy()
	markH := float64(size) * 0.52 // 标记高度占画布 52%
	scale := markH / float64(bh)  // 源像素 → 画布像素
	markW := float64(bw) * scale
	offX := (float64(size) - markW) / 2.0
	offY := (float64(size) - markH) / 2.0

	// 顶部 #5b99f1 → 底部 #3c83f1 的轻微对角渐变
	top := [3]float64{0x5b, 0x99, 0xf1}
	bot := [3]float64{0x3c, 0x83, 0xf1}

	radius := float64(size) * 0.225
	aa := float64(size) / 256.0 * 1.2 // 抗锯齿带宽度随画布缩放
	for y := 0; y < size; y++ {
		for x := 0; x < size; x++ {
			// 圆角方块描边：signed distance + 抗锯齿
			dx := math.Max(float64(radius)-math.Min(float64(x)+0.5, float64(size)-(float64(x)+0.5)), 0)
			dy := math.Max(float64(radius)-math.Min(float64(y)+0.5, float64(size)-(float64(y)+0.5)), 0)
			var cornerAlpha float64
			if x < int(radius) || x > size-int(radius) || y < int(radius) || y > size-int(radius) {
				d := math.Hypot(dx, dy) - radius
				cornerAlpha = clamp01(0.5 - d/aa)
			} else {
				cornerAlpha = 1
			}
			if cornerAlpha <= 0 {
				continue
			}

			t := (float64(x)/float64(size)*0.35 + float64(y)/float64(size)*0.65)
			r := top[0] + (bot[0]-top[0])*t
			g := top[1] + (bot[1]-top[1])*t
			b := top[2] + (bot[2]-top[2])*t

			// 标记 alpha：在源图上双线性采样 R/G 通道，白→1、蓝底→0
			mx := (float64(x) + 0.5 - offX) / scale
			my := (float64(y) + 0.5 - offY) / scale
			if mx >= 0 && my >= 0 && mx < float64(bw) && my < float64(bh) {
				ma := sampleMarkAlpha(banner, box, mx, my)
				if ma > 0 {
					r = r*(1-ma) + 255*ma
					g = g*(1-ma) + 255*ma
					b = b*(1-ma) + 255*ma
				}
			}

			dst.SetNRGBA(x, y, color.NRGBA{
				R: uint8(clamp255(r)),
				G: uint8(clamp255(g)),
				B: uint8(clamp255(b)),
				A: uint8(clamp255(cornerAlpha * 255)),
			})
		}
	}
	return dst
}

// sampleMarkAlpha 双线性采样标记 alpha。
// alpha 用“离白近还是离蓝底近”判定：白=1，品牌蓝底=0，边缘自然过渡。
func sampleMarkAlpha(banner image.Image, box image.Rectangle, mx, my float64) float64 {
	x0, y0 := int(math.Floor(mx)), int(math.Floor(my))
	fx, fy := mx-float64(x0), my-float64(y0)
	var acc, wsum float64
	for _, p := range [4][3]float64{
		{0, 0, (1 - fx) * (1 - fy)},
		{1, 0, fx * (1 - fy)},
		{0, 1, (1 - fx) * fy},
		{1, 1, fx * fy},
	} {
		sx := box.Min.X + x0 + int(p[0])
		sy := box.Min.Y + y0 + int(p[1])
		if sx < box.Min.X || sx >= box.Max.X || sy < box.Min.Y || sy >= box.Max.Y {
			continue
		}
		acc += alphaAt(banner, sx, sy) * p[2]
		wsum += p[2]
	}
	if wsum == 0 {
		return 0
	}
	return acc / wsum
}

// alphaAt 判定单个源像素属于白色标记的程度。
// 白条在 banner 里约为 #f2f7ff，蓝色底 #5b99f1~#3c83f1；用 min(R,G) 亮度区分：
// 蓝底 min≈60~91 → 0，白条 min≈245 → 1，抗锯齿边缘线性过渡。
func alphaAt(img image.Image, x, y int) float64 {
	r, g, _, _ := img.At(x, y).RGBA()
	r8, g8 := float64(r>>8), float64(g>>8)
	m := math.Min(r8, g8)
	return clamp01((m - 100) / 120)
}

// downscale 用预乘 alpha 的双线性平均缩放到 target 正方形。
func downscale(src *image.NRGBA, target int) *image.NRGBA {
	sw, sh := src.Bounds().Dx(), src.Bounds().Dy()
	dst := image.NewNRGBA(image.Rect(0, 0, target, target))
	ratio := float64(sw) / float64(target)
	for y := 0; y < target; y++ {
		for x := 0; x < target; x++ {
			x0 := int(float64(x) * ratio)
			x1 := int(float64(x+1) * ratio)
			y0 := int(float64(y) * ratio)
			y1 := int(float64(y+1) * ratio)
			if x1 <= x0 {
				x1 = x0 + 1
			}
			if y1 <= y0 {
				y1 = y0 + 1
			}
			var sr, sg, sb, sa, n float64
			for sy := y0; sy < y1 && sy < sh; sy++ {
				for sx := x0; sx < x1 && sx < sw; sx++ {
					c := src.NRGBAAt(sx, sy)
					a := float64(c.A) / 255.0
					sr += float64(c.R) * a
					sg += float64(c.G) * a
					sb += float64(c.B) * a
					sa += a
					n++
				}
			}
			if n == 0 || sa == 0 {
				continue
			}
			dst.SetNRGBA(x, y, color.NRGBA{
				R: uint8(clamp255(sr / sa)),
				G: uint8(clamp255(sg / sa)),
				B: uint8(clamp255(sb / sa)),
				A: uint8(clamp255(sa / n * 255)),
			})
		}
	}
	return dst
}

func clamp01(v float64) float64 {
	if v < 0 {
		return 0
	}
	if v > 1 {
		return 1
	}
	return v
}

func clamp255(v float64) float64 {
	if v < 0 {
		return 0
	}
	if v > 255 {
		return 255
	}
	return v
}
