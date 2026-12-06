# -*- coding: utf-8 -*-
"""Helpers for the ACI 211.1-91 explainer parts. [[text]] becomes an LTR span."""
import re
from common import ltr, tbl, steps, ul, note, warn, fig
def X(s): return re.sub(r'\[\[(.+?)\]\](?!\])', lambda m: ltr(m.group(1)), s)
def T(h, r): return X(tbl(h, r))
def S(items): return X(steps(items))
def U(items): return X(ul(items))
def N(t): return X(note(t))
def W(t): return X(warn(t))
def P(t): return X('<p>' + t + '</p>')
def H1(t): return '<h1>' + t + '</h1>'
def H2(t): return X('<h2>' + t + '</h2>')
def H3(t): return X('<h3>' + t + '</h3>')
def IMG(path, cap, extra=''): return fig('<img class="src" src="%s"%s>' % (path, extra), X(cap))
