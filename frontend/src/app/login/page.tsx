"use client";

import { useEffect, useState } from "react";

import { authDiagnostic, beginLogin, getValidAccessToken, isKeycloakMode, switchAccount } from "../../lib/auth";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isKeycloakMode()) return;
    void getValidAccessToken().then((token) => {
      if (token) window.location.replace("/");
    }).catch((cause) => {
      authDiagnostic("login.session-check.failed", { errorType: cause instanceof Error ? cause.name : "Unknown" }, true);
      setError("기존 로그인 정보를 확인하지 못했습니다. 다른 계정으로 다시 로그인해 주세요.");
    });
  }, []);

  const login = async (force = false) => {
    setLoading(true);
    setError("");
    try {
      const returnTo = new URLSearchParams(window.location.search).get("returnTo") || "/";
      if (force) await switchAccount();
      else await beginLogin(returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/");
    } catch (cause) {
      authDiagnostic("login.begin.failed", { errorType: cause instanceof Error ? cause.name : "Unknown" }, true);
      setError("로그인 페이지로 이동하지 못했습니다. 인증 서버 설정을 확인해 주세요.");
      setLoading(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-brand">
          <span className="auth-brand-mark" aria-hidden="true">B</span>
          <div><strong>기술문서 AI Viewer</strong><span>BOOK VIEWER</span></div>
        </div>
        <div className="login-copy">
          <span className="login-eyebrow">SECURE ACCESS</span>
          <h1>사내 계정으로 로그인</h1>
          <p>기술문서 열람, 번역 및 AI 질의응답 서비스를 이용하려면 사내 인증이 필요합니다.</p>
        </div>
        {error ? <div className="login-error">{error}</div> : null}
        {isKeycloakMode() ? (
          <button className="auth-primary-button login-button" type="button" onClick={() => void login()} disabled={loading}>
            {loading ? "로그인 페이지로 이동 중..." : "사내 계정 로그인"}
          </button>
        ) : (
          <button className="auth-primary-button login-button" type="button" onClick={() => window.location.assign("/")}>프로토타입 열기</button>
        )}
        {isKeycloakMode() && error ? <button className="auth-primary-button" type="button" onClick={() => void login(true)} disabled={loading}>다른 계정으로 로그인</button> : null}
        <div className="login-meta">
          <span>계정과 권한은 Keycloak 사내 인증 시스템에서 관리됩니다.</span>
          <span>관리자 권한은 지정된 관리자 그룹에 따라 자동 적용됩니다.</span>
        </div>
      </section>
      <aside className="login-sidecopy" aria-hidden="true">
        <span>DOCUMENT INTELLIGENCE</span>
        <strong>문서를 찾고,<br />읽고,<br />질문하는 하나의 공간.</strong>
        <p>PostgreSQL 기반 원문과 RAG 검색을 연결한 폐쇄망 기술문서 AI 서비스</p>
      </aside>
    </main>
  );
}
