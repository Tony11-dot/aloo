using System;
using Unit4.CollectionsLib;

public class Program
{
    public static Node<int> InsertSorted(Node<int> lst, int x)
    {
        Node<int> node = new Node<int>(x);
        if (lst == null || x <= lst.GetValue())          // x goes first
        {
            node.SetNext(lst);
            return node;
        }
        Node<int> copy = new Node<int>(lst.GetValue()), c = copy;
for (Node<int> s = lst.GetNext(); s != null; s = s.GetNext()) { c.SetNext(new Node<int>(s.GetValue())); c = c.GetNext(); }
lst = copy;
Node<int> p = lst;
        while (p.GetNext() != null && p.GetNext().GetValue() < x) p = p.GetNext();
        node.SetNext(p.GetNext());
        p.SetNext(node);
        return lst;
    }

    // ---- Given: do not change anything below this line ----

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Node<int> lst = TestIO.ReadChain();
        int x = TestIO.ReadInt();
        Node<int> first = lst, last = lst;
        while (last != null && last.GetNext() != null) last = last.GetNext();
        Node<int> res = InsertSorted(lst, x);
        Console.Write(TestIO.Show(res));
        if (!TestIO.Holds(res, first) || !TestIO.Holds(res, last)) Console.Write("  (the chain's own nodes are not in it: another chain was built)");
    }
}

// Reads the test's input and writes values the way the examples show them.
static class TestIO
{
    static string[] words;
    static int pos;

    public static int ReadInt()
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        return int.Parse(words[pos++]);
    }

    // n, then the n values of the chain from its first node (n = 0 is an empty chain: null)
    public static Node<int> ReadChain()
    {
        int n = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < n; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // n, then the n values of the queue from its head to its tail
    public static Queue<int> ReadQueue()
    {
        int n = ReadInt();
        Queue<int> q = new Queue<int>();
        for (int i = 0; i < n; i++) q.Insert(ReadInt());
        return q;
    }

    // true if node is one of the nodes of the chain res (null is always there)
    public static bool Holds(Node<int> res, Node<int> node)
    {
        if (node == null) return true;
        for (int i = 0; res != null && i < 100000; i++, res = res.GetNext())
            if (object.ReferenceEquals(res, node)) return true;
        return false;
    }

    public static string Show(bool b) { return b ? "true" : "false"; }

    // 4 -> 9 -> 1 -> null
    public static string Show(Node<int> lst)
    {
        System.Text.StringBuilder s = new System.Text.StringBuilder();
        for (int i = 0; lst != null; i++, lst = lst.GetNext())
        {
            if (i == 100000) return s + "... (the chain never ends: is there a cycle?)";
            s.Append(lst.GetValue()).Append(" -> ");
        }
        return s.Append("null").ToString();
    }

    // [5, 11, 6] from the head to the tail; the queue is left as it was
    public static string Show(Queue<int> q)
    {
        Queue<int> temp = new Queue<int>();
        System.Text.StringBuilder s = new System.Text.StringBuilder("[");
        while (!q.IsEmpty())
        {
            int x = q.Remove();
            if (!temp.IsEmpty()) s.Append(", ");
            s.Append(x);
            temp.Insert(x);
        }
        while (!temp.IsEmpty()) q.Insert(temp.Remove());
        return s.Append("]").ToString();
    }
}
