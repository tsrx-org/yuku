const yuku = @import("parser");
const Node = @import("tsrx_core.zig").Node;

const NodeIndex = yuku.ast.NodeIndex;
const Printer = yuku.dialect.Printer;

pub fn print(w: *Printer, kind: Node, children: []const NodeIndex) void {
    switch (kind) {
        .code_block => {
            w.write("@");
            const rendered = children[children.len - 1] != .null;
            w.block(children[0 .. children.len - @intFromBool(!rendered)]);
        },
        .template => w.block(children),
        .@"if" => printIf(w, "@if", children),
        .else_if => printIf(w, "if", children),
        .@"for", .for_await => {
            w.write(if (kind == .for_await) "@for await" else "@for");
            w.space();
            w.write("(");
            switch (w.tree().data(children[0])) {
                .variable_declaration => |declaration| {
                    w.write(declaration.kind.toString());
                    w.write(" ");
                    w.node(w.tree().extra(declaration.declarators)[0]);
                },
                else => w.node(children[0]),
            }
            w.write(" of ");
            w.node(children[1]);
            if (children[2] != .null) {
                w.write("; index ");
                w.node(children[2]);
            }
            if (children[3] != .null) {
                w.write("; key ");
                w.node(children[3]);
            }
            w.write(")");
            w.space();
            w.node(children[4]);
            printClause(w, "@empty", children[5]);
        },
        .@"switch" => {
            w.write("@switch");
            printHead(w, children[0]);
            w.block(children[1..]);
        },
        .case => {
            if (children[0] == .null) {
                w.write("@default:");
            } else {
                w.write("@case ");
                w.node(children[0]);
                w.write(":");
            }
            w.space();
            w.node(children[1]);
        },
        .@"try" => {
            w.write("@try");
            w.space();
            w.node(children[0]);
            printClause(w, "@pending", children[1]);
            if (children[2] == .null) return;
            w.space();
            w.node(children[2]);
        },
        .@"catch" => {
            w.write("@catch");
            w.space();
            if (children[0] != .null) {
                w.write("(");
                w.node(children[0]);
                if (children[1] != .null) {
                    w.write(",");
                    w.space();
                    w.node(children[1]);
                }
                w.write(")");
                w.space();
            }
            w.node(children[2]);
        },
        .style => for (children) |child| w.node(child),
        .shorthand => w.node(children[1]),
        .style_sheet => w.node(children[0]),
        else => {},
    }
}

fn printIf(w: *Printer, keyword: []const u8, children: []const NodeIndex) void {
    w.write(keyword);
    printHead(w, children[0]);
    w.node(children[1]);
    if (children[2] == .null) return;
    w.space();
    w.write("@else");
    w.space();
    w.node(children[2]);
}

fn printHead(w: *Printer, head: NodeIndex) void {
    w.space();
    w.write("(");
    w.node(head);
    w.write(")");
    w.space();
}

fn printClause(w: *Printer, keyword: []const u8, block: NodeIndex) void {
    if (block == .null) return;
    w.space();
    w.write(keyword);
    w.space();
    w.node(block);
}
