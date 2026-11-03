import { execFileSync } from "node:child_process";

const ONE_DAY = 86_400_000;
const cache = new Map<string, Date | null>();

/** 读取某个文件最后一次 git 提交时间（路径相对项目根目录）。没有 git / 未被跟踪时返回 null。 */
function readGitCommitDate(filePath: string): Date | null {
	const cached = cache.get(filePath);
	if (cached !== undefined) return cached;

	let result: Date | null = null;
	try {
		const out = execFileSync(
			"git",
			["log", "-1", "--format=%cI", "--", filePath],
			{
				cwd: process.cwd(),
				encoding: "utf8",
				stdio: ["ignore", "pipe", "ignore"],
			},
		).trim();
		if (out) {
			const parsed = new Date(out);
			if (!Number.isNaN(parsed.getTime())) result = parsed;
		}
	} catch {
		// 没有 git、浅克隆（fetch-depth: 1）或文件没有被跟踪
		result = null;
	}

	cache.set(filePath, result);
	return result;
}

/**
 * 推导文章「最后更新时间」：
 * 1. frontmatter 写了的 `updated` 优先；
 * 2. 否则取该文件的最后一次 git 提交时间；
 * 3. 提交时间距发布时间不足 1 天时视为「没改过」，不显示更新日期。
 */
export function resolvePostUpdated(
	published: Date,
	filePath?: string,
): Date | undefined {
	if (!filePath) return undefined;

	const commitDate = readGitCommitDate(filePath);
	if (!commitDate) return undefined;

	return commitDate.getTime() - published.getTime() >= ONE_DAY
		? commitDate
		: undefined;
}
