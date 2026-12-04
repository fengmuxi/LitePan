package security

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestOriginMatchesPattern(t *testing.T) {
	cases := []struct {
		name    string
		pattern string
		origin  string
		want    bool
	}{
		{"exact match", "https://a.fnnas.com", "https://a.fnnas.com", true},
		{"exact mismatch host", "https://a.fnnas.com", "https://b.fnnas.com", false},
		{"exact mismatch scheme", "https://a.fnnas.com", "http://a.fnnas.com", false},
		{"wildcard subdomain", "https://*.fnnas.com", "https://abc.fnnas.com", true},
		{"wildcard multi-level", "https://*.fnnas.com", "https://a.b.fnnas.com", true},
		{"wildcard rejects bare domain", "https://*.fnnas.com", "https://fnnas.com", false},
		{"wildcard rejects other domain", "https://*.fnnas.com", "https://abc.example.com", false},
		{"wildcard rejects different scheme", "https://*.fnnas.com", "http://abc.fnnas.com", false},
		{"empty pattern", "", "https://a.fnnas.com", false},
		{"empty origin", "https://*.fnnas.com", "", false},
		{"pattern without scheme", "*.fnnas.com", "https://abc.fnnas.com", false},
		{"case insensitive host", "https://*.FNNAS.com", "https://ABC.fnnas.COM", true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := OriginMatchesPattern(tc.pattern, tc.origin); got != tc.want {
				t.Fatalf("OriginMatchesPattern(%q, %q) = %v, want %v", tc.pattern, tc.origin, got, tc.want)
			}
		})
	}
}

func TestParseTrustedOrigins(t *testing.T) {
	got := ParseTrustedOrigins("https://a.example.com; https://*.fnnas.com\nhttp://b.example.com,,")
	want := []string{"https://a.example.com", "https://*.fnnas.com", "http://b.example.com"}
	if len(got) != len(want) {
		t.Fatalf("parsed %v, want %v", got, want)
	}
	for i := range want {
		if got[i] != want[i] {
			t.Fatalf("item %d = %q, want %q", i, got[i], want[i])
		}
	}
	if len(ParseTrustedOrigins("")) != 0 {
		t.Fatal("empty config should yield empty list")
	}
}

func TestRequestOriginAllowedWithWildcard(t *testing.T) {
	allowed := []string{"https://*.fnnas.com"}

	req := httptest.NewRequest(http.MethodPost, "http://192.168.1.10:5211/api/cross-transfer/execute", nil)
	// FN Connect 场景：浏览器 Origin 是 https 中转域名，请求经网关转发后 Host 仍是内网地址。
	req.Header.Set("Origin", "https://abc123.fnnas.com")
	if !RequestOriginAllowed(req, allowed) {
		t.Fatal("wildcard pattern should allow fnnas subdomain origin")
	}

	req2 := httptest.NewRequest(http.MethodPost, "http://192.168.1.10:5211/api/cross-transfer/execute", nil)
	req2.Header.Set("Origin", "https://evil.example.com")
	if RequestOriginAllowed(req2, allowed) {
		t.Fatal("unrelated origin must stay rejected")
	}
}

func TestRequestOriginAllowedSameHostAlwaysOK(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "http://192.168.1.10:5211/api/cross-transfer/execute", nil)
	req.Header.Set("Origin", "http://192.168.1.10:5211")
	if !RequestOriginAllowed(req, nil) {
		t.Fatal("same-host origin should be allowed without any config")
	}
}
