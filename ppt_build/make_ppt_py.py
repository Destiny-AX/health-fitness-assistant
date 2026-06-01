#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Apple Keynote 风 PPT 生成器 — Python 版本（python-pptx）
作为 make_ppt_v2.js 的纯 Python 后备方案，不依赖 Node.js。
"""
import os
import sys
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dgm.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE, XL_LEGEND_POSITION
