t = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3))
assert depth(t) == 3 and depth(None) == 0 and diameter(t) == 3
assert lca(t, t.left.left, t.left.right) is t.left and lca(t, t.left.left, t.right) is t
