package security

import (
	"net/http"
	"net/url"
	"os"
	"strings"
)

var defaultDevCORSOrigins = []string{
	"http://127.0.0.1:5211",
	"http://localhost:5211",
	"http://127.0.0.1:5173",
	"http://localhost:5173",
	"http://[::1]:5211",
	"http://[::1]:5173",
}

func AllowedCORSOrigins() []string {
	raw := strings.TrimSpace(os.Getenv("LITEPAN_CORS_ORIGINS"))
	if raw == "" {
		return append([]string(nil), defaultDevCORSOrigins...)
	}
	raw = strings.NewReplacer(";", ",", "\n", ",").Replace(raw)
	seen := map[string]struct{}{}
	out := make([]string, 0)
	for _, item := range strings.Split(raw, ",") {
		normalized := normalizeOrigin(item)
		if normalized == "" {
			continue
		}
		if _, ok := seen[normalized]; ok {
			continue
		}
		seen[normalized] = struct{}{}
		out = append(out, normalized)
	}
	return out
}

func RequestOriginAllowed(r *http.Request, allowed []string) bool {
	requestOrigin := requestOrigin(r)
	if requestOrigin == "" {
		return true
	}
	if requestOrigin == normalizeOrigin(requestBaseURL(r)) {
		return true
	}
	if len(allowed) == 0 {
		allowed = AllowedCORSOrigins()
	}
	for _, item := range allowed {
		if OriginMatchesPattern(normalizeOrigin(item), requestOrigin) {
			return true
		}
	}
	return false
}

// OriginMatchesPattern 判断 origin 是否命中 pattern，供后台配置的信任来源使用。
// 支持两种形式：
//   - 精确来源：https://a.example.com
//   - 通配子域名：https://*.example.com，匹配该域名的任意子域名（含多级），
//     但不匹配裸域名本身；通配只允许出现在 host 首段，避免歧义。
func OriginMatchesPattern(pattern, origin string) bool {
	if pattern == "" || origin == "" {
		return false
	}
	if pattern == origin {
		return true
	}
	patternScheme, patternHost, ok := splitSchemeHost(pattern)
	if !ok {
		return false
	}
	originScheme, originHost, ok := splitSchemeHost(origin)
	if !ok || originScheme != patternScheme {
		return false
	}
	if !strings.HasPrefix(patternHost, "*.") {
		return false
	}
	suffix := patternHost[1:] // ".example.com"
	return strings.HasSuffix(originHost, suffix) && len(originHost) > len(suffix)
}

// splitSchemeHost 拆出小写的 scheme 与 host，仅接受 http/https。
func splitSchemeHost(value string) (scheme, host string, ok bool) {
	index := strings.Index(value, "://")
	if index <= 0 {
		return "", "", false
	}
	scheme = strings.ToLower(value[:index])
	host = strings.ToLower(value[index+3:])
	if (scheme != "http" && scheme != "https") || host == "" {
		return "", "", false
	}
	return scheme, host, true
}

// ParseTrustedOrigins 解析后台配置的信任来源，逗号 / 分号 / 换行均可作分隔符。
// 规范化失败的条目直接丢弃，调用方拿到的列表已可安全参与匹配。
func ParseTrustedOrigins(raw string) []string {
	out := make([]string, 0)
	for _, item := range strings.FieldsFunc(raw, func(r rune) bool {
		return r == ',' || r == ';' || r == '\n' || r == '\r'
	}) {
		normalized := normalizeOrigin(item)
		if normalized == "" {
			continue
		}
		out = append(out, normalized)
	}
	return out
}

func requestOrigin(r *http.Request) string {
	if origin := normalizeOrigin(r.Header.Get("Origin")); origin != "" {
		return origin
	}
	return normalizeOrigin(r.Header.Get("Referer"))
}

func RequestBaseURL(r *http.Request) string {
	return requestBaseURL(r)
}

func requestBaseURL(r *http.Request) string {
	proto := strings.TrimSpace(strings.Split(r.Header.Get("X-Forwarded-Proto"), ",")[0])
	host := strings.TrimSpace(strings.Split(r.Header.Get("X-Forwarded-Host"), ",")[0])
	if host == "" {
		host = strings.TrimSpace(r.Host)
	}
	scheme := proto
	if scheme == "" {
		if r.TLS != nil {
			scheme = "https"
		} else {
			scheme = "http"
		}
	}
	if host == "" {
		return strings.ToLower(strings.TrimSuffix(r.URL.String(), r.URL.RequestURI()))
	}
	return strings.ToLower(scheme + "://" + host)
}

func normalizeOrigin(value string) string {
	text := strings.TrimSpace(value)
	if text == "" {
		return ""
	}
	u, err := url.Parse(text)
	if err == nil && u.Scheme != "" && u.Host != "" {
		return strings.ToLower(u.Scheme + "://" + u.Host)
	}
	return strings.ToLower(strings.TrimSuffix(text, "/"))
}

func SecureCookie(r *http.Request) bool {
	proto := strings.TrimSpace(strings.Split(r.Header.Get("X-Forwarded-Proto"), ",")[0])
	if strings.EqualFold(proto, "https") {
		return true
	}
	if strings.EqualFold(proto, "http") {
		return false
	}
	host := strings.ToLower(strings.TrimSpace(r.Host))
	if strings.HasPrefix(host, "localhost") || strings.HasPrefix(host, "127.0.0.1") || strings.HasPrefix(host, "[::1]") {
		return false
	}
	return proto != ""
}
