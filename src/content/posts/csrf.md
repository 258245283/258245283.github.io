---
title: CSRF
published: 2026-10-27
description: CSRF概念及相关防御
tags: [csrf]
category: 笔记
---


这四关不同
### 2.3.1 —— 没有防御措施（lab-no-defenses）
改邮箱的请求里 压根没有 token ，也没有其他校验。攻击者随意伪造，受害者点开就中招。
 这是最基础的一关，你刚做完的就是它。
### 2.3.2 —— 令牌验证依赖请求方法
程序在请求用 POST 时严格校验 token ，但改用 GET 时直接跳过校验 。

绕过思路：把`POST /change-email` 改成`GET /change-email?email=xxx` ，token 校验就形同虚设。
 漏洞根因：开发者只对"表单提交"（POST）加了防护，忘了 GET 也能改数据。
### 2.3.3 —— 令牌验证依赖 token 是否存在
程序的校验逻辑是" 如果请求里带了 token 就校验它；如果没带，就跳过校验 "。

绕过思路：把`email=xxx&csrf=abcdef` 里的 `&csrf=abcdef` 整个删掉 ，变成`email=xxx` ，服务端一看没 token，就不校验了，直接放行。
 漏洞根因：用`if (存在 token) 校验` 这种逻辑，而不是`if (没 token) 拒绝` 。
### 2.3.4 —— 令牌未绑定到用户会话
程序维护一个 全局 token 池 ，只要是你发过的有效 token，任何人都能用， 不检查"这个 token 是不是发给当前这个用户的" 。

绕过思路：攻击者用 自己的账号登录，拿到一个有效 token ，然后把它塞进打给受害者的请求里，照样成功。
 漏洞根因：token 应该跟"用户会话"一一绑定，但这里没绑，变成了"你有 token 就行，谁的都行"。