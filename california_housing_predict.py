#!/usr/bin/env python3
"""
加州房价预测 —— 基于 scikit-learn 的完整机器学习流程

数据集: California Housing (fetch_california_housing)
目标: 预测街区的房屋价值中位数（单位：万美元）

流程:
  1. 加载数据 & 探索性分析
  2. 划分训练集 / 测试集
  3. 特征标准化
  4. 训练多个回归模型
  5. 模型评估与对比
  6. 选择最优模型
  7. 超参数调优 (GridSearchCV)
  8. 最终模型保存与预测示例

参考: scikit-learn 官方文档 https://scikit-learn.org/
"""

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.datasets import fetch_california_housing
from sklearn.model_selection import train_test_split, cross_val_score, GridSearchCV
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.svm import SVR
from sklearn.metrics import (
    mean_squared_error,
    mean_absolute_error,
    r2_score,
    explained_variance_score,
)
from sklearn.pipeline import Pipeline
import joblib
import warnings
import ssl

# Fix: macOS Python 3.7 证书问题，全局关闭 SSL 验证
ssl._create_default_https_context = ssl._create_unverified_context

warnings.filterwarnings("ignore")

# ═══════════════════════════════════════════
# 1. 加载数据
# ═══════════════════════════════════════════
print("=" * 60)
print("1. 加载 California Housing 数据集")
print("=" * 60)

# 优先使用 sklearn 内置加载器（已有缓存则秒读），
# 下载受限时改用 GitHub 镜像，自动构造与 sklearn 等价的特征
_USE_SKLEARN = True  # 设为 False 可强制走 GitHub 镜像

housing = None
if _USE_SKLEARN:
    try:
        housing = fetch_california_housing(as_frame=True)
        print("  ✓ 通过 sklearn 内置加载器获取")
    except Exception:
        print("  sklearn 加载失败，切换到 GitHub 镜像 ...")

if housing is None:
    print("  从 GitHub 镜像下载数据集 ...")
    import io

    url = (
        "https://raw.githubusercontent.com/ageron/"
        "handson-ml2/master/datasets/housing/housing.csv"
    )
    raw_df = pd.read_csv(url)

    # 处理缺失值（total_bedrooms 有 207 个缺失）
    raw_df["total_bedrooms"] = raw_df["total_bedrooms"].fillna(
        raw_df["total_bedrooms"].median()
    )

    # 按 sklearn 方式构造衍生特征
    raw_df["AveRooms"] = raw_df["total_rooms"] / raw_df["households"]
    raw_df["AveBedrms"] = raw_df["total_bedrooms"] / raw_df["households"]
    raw_df["AveOccup"] = raw_df["population"] / raw_df["households"]

    # 特征名与 sklearn fetch_california_housing 对齐
    FEATURE_NAMES = [
        "MedInc", "HouseAge", "AveRooms", "AveBedrms",
        "Population", "AveOccup", "Latitude", "Longitude",
    ]
    X_raw = pd.DataFrame(
        {
            "MedInc": raw_df["median_income"],
            "HouseAge": raw_df["housing_median_age"],
            "AveRooms": raw_df["AveRooms"],
            "AveBedrms": raw_df["AveBedrms"],
            "Population": raw_df["population"],
            "AveOccup": raw_df["AveOccup"],
            "Latitude": raw_df["latitude"],
            "Longitude": raw_df["longitude"],
        }
    )
    y_raw = pd.Series(raw_df["median_house_value"], name="MedHouseVal")
    df_full = pd.concat([X_raw, y_raw], axis=1)

    from sklearn.utils import Bunch

    housing = Bunch(
        data=X_raw,
        target=y_raw,
        feature_names=FEATURE_NAMES,
        target_names=["MedHouseVal"],
        frame=df_full,
        DESCR="California Housing (GitHub mirror)",
    )
    print("  ✓ 通过 GitHub 镜像加载完成")
X = housing.data  # DataFrame: 8 个特征
y = housing.target  # Series: 房价中位数（单位：10万美元）

# 合并便于探索
df = housing.frame

print(f"样本数: {df.shape[0]}")
print(f"特征数: {X.shape[1]}")
print(f"\n目标变量: {housing.target_names[0]}")
print(f"\n特征列表:")
for name in housing.feature_names:
    print(f"  - {name}")
print(f"\n{df.describe().round(2)}\n")

# ─── 查看目标分布 ───
plt.figure(figsize=(10, 4))
plt.subplot(1, 2, 1)
y.hist(bins=50, edgecolor="black")
plt.xlabel("Median House Value (万美元)")
plt.ylabel("频数")
plt.title("目标变量分布")

plt.subplot(1, 2, 2)
y.hist(bins=50, edgecolor="black", cumulative=True, density=True)
plt.xlabel("Median House Value (万美元)")
plt.ylabel("累计比例")
plt.title("累计分布")
plt.tight_layout()
plt.savefig("output_target_distribution.png", dpi=150)
plt.close()
print("→ 目标分布图已保存: output_target_distribution.png\n")

# ═══════════════════════════════════════════
# 2. 训练集 / 测试集划分
# ═══════════════════════════════════════════
print("=" * 60)
print("2. 划分训练集 / 测试集")
print("=" * 60)

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

print(f"训练集: {X_train.shape[0]} 样本")
print(f"测试集: {X_test.shape[0]} 样本\n")

# ═══════════════════════════════════════════
# 3. 特征标准化
# ═══════════════════════════════════════════
print("=" * 60)
print("3. 特征标准化 (StandardScaler)")
print("=" * 60)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

print(f"训练集均值: {X_train_scaled.mean(axis=0)[:3]} ...")
print(f"训练集标准差: {X_train_scaled.std(axis=0)[:3]} ...\n")

# ═══════════════════════════════════════════
# 4. 训练多个模型
# ═══════════════════════════════════════════
print("=" * 60)
print("4. 模型训练 & 交叉验证")
print("=" * 60)

models = {
    "LinearRegression": LinearRegression(),
    "Ridge (α=1.0)": Ridge(alpha=1.0),
    "Lasso (α=0.01)": Lasso(alpha=0.01, max_iter=10000),
    "RandomForest": RandomForestRegressor(
        n_estimators=100, max_depth=15, random_state=42, n_jobs=-1
    ),
    "GradientBoosting": GradientBoostingRegressor(
        n_estimators=100, max_depth=5, learning_rate=0.1, random_state=42
    ),
    "SVR (RBF)": SVR(kernel="rbf", C=1.0, epsilon=0.1),
}

results = []

for name, model in models.items():
    print(f"  训练: {name} ...", end=" ")

    # 对于线性模型使用标准化后的数据，其他模型使用原始数据
    if name in ("LinearRegression", "Ridge (α=1.0)", "Lasso (α=0.01)", "SVR (RBF)"):
        X_tr, X_te = X_train_scaled, X_test_scaled
    else:
        X_tr, X_te = X_train, X_test

    model.fit(X_tr, y_train)
    y_pred = model.predict(X_te)

    rmse = np.sqrt(mean_squared_error(y_test, y_pred))
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)

    # 5 折交叉验证
    cv_scores = cross_val_score(
        model, X_tr, y_train, cv=5, scoring="r2", n_jobs=-1
    )

    results.append(
        {
            "Model": name,
            "RMSE": round(rmse, 4),
            "MAE": round(mae, 4),
            "R²": round(r2, 4),
            "CV R² (mean)": round(cv_scores.mean(), 4),
            "CV R² (std)": round(cv_scores.std(), 4),
        }
    )
    print(f"R² = {r2:.4f}, RMSE = {rmse:.4f}")

# 汇总对比表
print(f"\n{'─' * 80}")
results_df = pd.DataFrame(results).sort_values("R²", ascending=False)
print(results_df.to_string(index=False))
print(f"{'─' * 80}\n")

# ═══════════════════════════════════════════
# 5. 可视化模型对比
# ═══════════════════════════════════════════
print("5. 生成模型对比图 ...")

fig, axes = plt.subplots(1, 3, figsize=(15, 4.5))

# R²
axes[0].barh(results_df["Model"], results_df["R²"], color="steelblue", edgecolor="white")
axes[0].set_xlabel("R² Score")
axes[0].set_title("模型 R² 对比（越高越好）")
axes[0].axvline(x=0, color="gray", linestyle="--")
for i, v in enumerate(results_df["R²"]):
    axes[0].text(v + 0.005, i, f"{v:.3f}", va="center", fontsize=10)

# RMSE
axes[1].barh(
    results_df["Model"], results_df["RMSE"], color="firebrick", edgecolor="white"
)
axes[1].set_xlabel("RMSE (万美元)")
axes[1].set_title("模型 RMSE 对比（越低越好）")
for i, v in enumerate(results_df["RMSE"]):
    axes[1].text(v + 0.002, i, f"{v:.3f}", va="center", fontsize=10)

# CV R²
axes[2].barh(
    results_df["Model"],
    results_df["CV R² (mean)"],
    xerr=results_df["CV R² (std)"],
    color="seagreen",
    edgecolor="white",
    capsize=3,
)
axes[2].set_xlabel("CV R² (mean ± std)")
axes[2].set_title("5-折交叉验证 R²")
for i, (mean, std) in enumerate(
    zip(results_df["CV R² (mean)"], results_df["CV R² (std)"])
):
    axes[2].text(mean + std + 0.005, i, f"{mean:.3f}", va="center", fontsize=10)

plt.tight_layout()
plt.savefig("output_model_comparison.png", dpi=150)
plt.close()
print("→ 模型对比图已保存: output_model_comparison.png\n")

# ═══════════════════════════════════════════
# 6. 选择最优模型
# ═══════════════════════════════════════════
print("=" * 60)
print("6. 选择最优模型")
print("=" * 60)

best_model_name = results_df.iloc[0]["Model"]
print(f"表现最好的模型: {best_model_name}")
print(f"  R²  = {results_df.iloc[0]['R²']:.4f}")
print(f"  RMSE = {results_df.iloc[0]['RMSE']:.4f}\n")

# ═══════════════════════════════════════════
# 7. 超参数调优 (GridSearchCV)
# ═══════════════════════════════════════════
print("=" * 60)
print("7. 超参数调优 —— GradientBoostingRegressor")
print("=" * 60)

param_grid = {
    "n_estimators": [100, 200, 300],
    "max_depth": [4, 6, 8],
    "learning_rate": [0.05, 0.1, 0.2],
    "subsample": [0.8, 1.0],
}

print("  正在搜索最佳超参数（可能需要几分钟）...")
grid_search = GridSearchCV(
    GradientBoostingRegressor(random_state=42),
    param_grid,
    cv=5,
    scoring="r2",
    n_jobs=-1,
    verbose=1,
)
grid_search.fit(X_train, y_train)

print(f"\n  最佳参数: {grid_search.best_params_}")
print(f"  最佳得分 (CV R²): {grid_search.best_score_:.4f}\n")

best_model = grid_search.best_estimator_

# ═══════════════════════════════════════════
# 8. 最终评估
# ═══════════════════════════════════════════
print("=" * 60)
print("8. 最终模型评估")
print("=" * 60)

y_pred_final = best_model.predict(X_test)

rmse = np.sqrt(mean_squared_error(y_test, y_pred_final))
mae = mean_absolute_error(y_test, y_pred_final)
r2 = r2_score(y_test, y_pred_final)
evs = explained_variance_score(y_test, y_pred_final)

print(f"  RMSE             = {rmse:.4f} 万美元")
print(f"  MAE              = {mae:.4f} 万美元")
print(f"  R²               = {r2:.4f}")
print(f"  Explained Var    = {evs:.4f}")

# ═══════════════════════════════════════════
# 9. 预测结果可视化
# ═══════════════════════════════════════════
print("\n9. 生成预测结果图 ...")

fig, axes = plt.subplots(1, 2, figsize=(12, 5))

# 预测 vs 真实
axes[0].scatter(y_test, y_pred_final, alpha=0.3, s=10, color="steelblue")
axes[0].plot(
    [y_test.min(), y_test.max()],
    [y_test.min(), y_test.max()],
    "r--",
    linewidth=2,
    label="完美预测",
)
axes[0].set_xlabel("真实值 (万美元)")
axes[0].set_ylabel("预测值 (万美元)")
axes[0].set_title(f"预测 vs 真实 (R² = {r2:.3f})")
axes[0].legend()

# 残差分布
residuals = y_test - y_pred_final
axes[1].scatter(y_pred_final, residuals, alpha=0.3, s=10, color="firebrick")
axes[1].axhline(y=0, color="gray", linestyle="--")
axes[1].set_xlabel("预测值 (万美元)")
axes[1].set_ylabel("残差 (真实 - 预测)")
axes[1].set_title("残差分布图")

plt.tight_layout()
plt.savefig("output_prediction_results.png", dpi=150)
plt.close()
print("→ 预测结果图已保存: output_prediction_results.png\n")

# ═══════════════════════════════════════════
# 10. 特征重要性
# ═══════════════════════════════════════════
print("=" * 60)
print("10. 特征重要性")
print("=" * 60)

# 用梯度提升的特征重要性
feature_importance = pd.DataFrame(
    {
        "特征": housing.feature_names,
        "重要性": best_model.feature_importances_,
    }
).sort_values("重要性", ascending=False)

print(feature_importance.to_string(index=False))

# 特征重要性图
plt.figure(figsize=(10, 5))
plt.barh(
    feature_importance["特征"][::-1],
    feature_importance["重要性"][::-1],
    color="steelblue",
    edgecolor="white",
)
plt.xlabel("相对重要性")
plt.title("特征重要性排名 (GradientBoostingRegressor)")
plt.tight_layout()
plt.savefig("output_feature_importance.png", dpi=150)
plt.close()
print("→ 特征重要性图已保存: output_feature_importance.png\n")

# ═══════════════════════════════════════════
# 11. 保存最终模型
# ═══════════════════════════════════════════
print("=" * 60)
print("11. 保存模型 & Scaler")
print("=" * 60)

joblib.dump(best_model, "california_housing_model.pkl")
joblib.dump(scaler, "california_housing_scaler.pkl")
print("→ 模型已保存: california_housing_model.pkl")
print("→ Scaler 已保存: california_housing_scaler.pkl\n")

# ═══════════════════════════════════════════
# 12. 加载模型并做预测示例
# ═══════════════════════════════════════════
print("=" * 60)
print("12. 加载模型 & 预测示例")
print("=" * 60)

loaded_model = joblib.load("california_housing_model.pkl")

# 取测试集中前 5 个样本做演示
sample_features = X_test.iloc[:5]
sample_true = y_test.iloc[:5].values
sample_pred = loaded_model.predict(sample_features)

print(f"\n{'特征':>40} | {'真实值':>8} | {'预测值':>8} | {'误差':>8}")
print("-" * 75)
for i in range(5):
    print(
        f"样本 {i + 1:<36} | {sample_true[i]:7.3f} | {sample_pred[i]:7.3f} | {abs(sample_true[i] - sample_pred[i]):7.3f}"
    )

# ═══════════════════════════════════════════
# 13. 管线式预测（Pipeline 示例）
# ═══════════════════════════════════════════
print(f"\n{'=' * 60}")
print("13. Pipeline 示例（标准化 + 预测一站式）")
print("=" * 60)

pipeline = Pipeline(
    [
        ("scaler", StandardScaler()),
        (
            "regressor",
            GradientBoostingRegressor(
                n_estimators=200, max_depth=6, learning_rate=0.1, random_state=42
            ),
        ),
    ]
)

pipeline.fit(X_train, y_train)
pipe_pred = pipeline.predict(X_test)
pipe_r2 = r2_score(y_test, pipe_pred)
print(f"Pipeline R² = {pipe_r2:.4f}")
print(f"Pipeline RMSE = {np.sqrt(mean_squared_error(y_test, pipe_pred)):.4f}")
print()

# ═══════════════════════════════════════════
# 完成
# ═══════════════════════════════════════════
print("=" * 60)
print("✅ 完整流程执行完毕！")
print("=" * 60)
print(f"""
生成的文件:
  output_target_distribution.png   - 目标变量分布图
  output_model_comparison.png      - 模型对比图
  output_prediction_results.png    - 预测 vs 真实 & 残差图
  output_feature_importance.png    - 特征重要性图
  california_housing_model.pkl     - 训练好的模型
  california_housing_scaler.pkl    - 标准化器
""")
