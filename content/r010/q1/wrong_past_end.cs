using System;
using Unit4.CollectionsLib;

public class Program
{
    public static bool IsIncluded(Node<int> lst1, Node<int> lst2)
    {
        Node<int> r = lst2;                              // the low of the current range; never goes back: O(N) in all
        for (Node<int> p = lst1; p != null; p = p.GetNext())
        {
            int x = p.GetValue();
            while (r != null && r.GetNext().GetValue() < x) r = r.GetNext().GetNext();   // skip ranges that end before x
            if (r == null) return true;
                if (x < r.GetValue()) return false;                          // x is before this range, or after all
        }
        return true;
    }

    // ---- Given: do not change anything below this line ----

    // Do not change Main: it reads the test, calls your method and prints the result.
    public static void Main()
    {
        Node<int> lst1, lst2;
        if (TestIO.NextIs("large")) TestIO.Large(out lst1, out lst2);   // a large test: the chains follow a rule
        else
        {
            lst1 = TestIO.ReadChain();
            lst2 = TestIO.ReadRanges();
        }
        Console.Write(TestIO.Show(IsIncluded(lst1, lst2)));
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

    // m, then m pairs "low high": the chain low, high, low, high, ... from its first node
    public static Node<int> ReadRanges()
    {
        int m = ReadInt();
        Node<int> first = null, last = null;
        for (int i = 0; i < 2 * m; i++)
        {
            Node<int> node = new Node<int>(ReadInt());
            if (first == null) first = node;
            else last.SetNext(node);
            last = node;
        }
        return first;
    }

    // true (and the word is used up) if the next word of the input is w
    public static bool NextIs(string w)
    {
        if (words == null) words = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        if (pos < words.Length && words[pos] == w) { pos++; return true; }
        return false;
    }

    // A large test is "large n k seed": n ranges, and a rising chain with at most one value in each range, made by a
    // fixed rule from seed. If k > 0, the value for range k is moved just before that range, into the gap, so it is in
    // no range. Its chains are too long to list in the input.
    public static void Large(out Node<int> lst1, out Node<int> lst2)
    {
        int n = ReadInt(), k = ReadInt();
        long seed = ReadInt();
        Node<int> f1 = null, l1 = null, f2 = null, l2 = null;
        int low = -1000000;
        for (int i = 1; i <= n; i++)
        {
            seed = (seed * 1103515245 + 12345) % 2147483648;
            int len = (int)(seed % 4), gap = 2 + (int)(seed / 4 % 3);
            Node<int> lo = new Node<int>(low), hi = new Node<int>(low + len);
            lo.SetNext(hi);
            if (f2 == null) f2 = lo; else l2.SetNext(lo);
            l2 = hi;
            if (i == k || seed / 16 % 5 != 0)                // most ranges get a value
            {
                Node<int> x = new Node<int>(i == k ? low - 1 : low + (int)(seed / 128 % (len + 1)));
                if (f1 == null) f1 = x; else l1.SetNext(x);
                l1 = x;
            }
            low += len + gap;
        }
        lst1 = f1;
        lst2 = f2;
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
